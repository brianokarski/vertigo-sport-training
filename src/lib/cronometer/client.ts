/**
 * CronometerClient — TypeScript port of cronometer-mcp/client.py
 *
 * Uses Cronometer's GWT-RPC protocol (no public API). Auth flow:
 *   1. GET login page → extract anti-CSRF token
 *   2. POST credentials → get session cookies + sesnonce
 *   3. GWT authenticate → get user_id
 *   4. GWT generateAuthorizationToken → get per-export token
 *
 * Session state is persisted to Dropbox to survive serverless cold starts.
 */

import Papa from "papaparse";
import type { CoachDropbox } from "../coach/dropbox";

// ── URLs ──────────────────────────────────────────────────────────────────────

const LOGIN_HTML_URL = "https://cronometer.com/login/";
const LOGIN_API_URL = "https://cronometer.com/login";
const GWT_BASE_URL = "https://cronometer.com/cronometer/app";
const EXPORT_URL = "https://cronometer.com/export";
const GWT_NOCACHE_JS_URL = "https://cronometer.com/cronometer/cronometer.nocache.js";

// ── GWT magic values (fall back to these if discovery fails) ──────────────────

const DEFAULT_GWT_CONTENT_TYPE = "text/x-gwt-rpc; charset=UTF-8";
const DEFAULT_GWT_MODULE_BASE = "https://cronometer.com/cronometer/";
const DEFAULT_GWT_PERMUTATION = "CBC38FBB0A1527BD5E68722DD9DABD27";
const DEFAULT_GWT_HEADER = "76FC4464E20E53D16663AC9A96A486B3";

// When measure_id is 0, use this NCCDB universal measure (works for all food sources).
const UNIVERSAL_MEASURE_ID = 124399;

const EXPORT_TYPES: Record<string, string> = {
  servings: "servings",
  daily_summary: "dailySummary",
  exercises: "exercises",
  biometrics: "biometrics",
  notes: "notes",
};

// ── Types ─────────────────────────────────────────────────────────────────────

type CookieJar = Record<string, string>;

type SessionState = {
  cookies: CookieJar;
  nonce: string;
  userId: string;
  gwtPermutation: string;
  gwtHeader: string;
  savedAt: string; // ISO timestamp
};

export type FoodSearchResult = {
  food_id: number;
  food_source_id: number;
  name: string;
  measure_desc: string;
  score: number;
};

export type AddServingResult = {
  serving_id: string;
  food_id: number;
  food_source_id: number;
};

// ── CronometerClient ──────────────────────────────────────────────────────────

export class CronometerClient {
  private cookies: CookieJar = {};
  private nonce: string | null = null;
  private userId: string | null = null;
  private gwtPermutation = DEFAULT_GWT_PERMUTATION;
  private gwtHeader = DEFAULT_GWT_HEADER;
  private authenticated = false;

  constructor(
    private readonly username: string,
    private readonly password: string,
    private readonly dbx: CoachDropbox,
    private readonly coachRoot: string,
  ) {}

  private get sessionPath() {
    return `${this.coachRoot}/data/cronometer-session.json`;
  }

  // ── Cookie management ──────────────────────────────────────────────────────

  private cookieHeader(): string {
    return Object.entries(this.cookies)
      .map(([k, v]) => `${k}=${v}`)
      .join("; ");
  }

  private extractCookies(headers: Headers): void {
    // getSetCookie() is available in Node.js 18.14+ / modern fetch
    const setCookies: string[] =
      typeof (headers as Headers & { getSetCookie?: () => string[] }).getSetCookie === "function"
        ? (headers as Headers & { getSetCookie: () => string[] }).getSetCookie()
        : headers.get("set-cookie")
          ? [headers.get("set-cookie")!]
          : [];

    for (const cookie of setCookies) {
      const [pair] = cookie.split(";");
      if (!pair) continue;
      const eqIdx = pair.indexOf("=");
      if (eqIdx === -1) continue;
      const name = pair.slice(0, eqIdx).trim();
      const value = pair.slice(eqIdx + 1).trim();
      if (name) this.cookies[name] = value;
    }
  }

  // ── Session persistence via Dropbox ────────────────────────────────────────

  private async saveSession(): Promise<void> {
    const state: SessionState = {
      cookies: this.cookies,
      nonce: this.nonce ?? "",
      userId: this.userId ?? "",
      gwtPermutation: this.gwtPermutation,
      gwtHeader: this.gwtHeader,
      savedAt: new Date().toISOString(),
    };
    try {
      await this.dbx.upload(this.sessionPath, JSON.stringify(state));
    } catch {
      // non-fatal
    }
  }

  private async restoreSession(): Promise<boolean> {
    try {
      const raw = await this.dbx.download(this.sessionPath);
      const state: SessionState = JSON.parse(raw);

      // Expire sessions older than 12 hours
      const ageHours = (Date.now() - new Date(state.savedAt).getTime()) / 3_600_000;
      if (ageHours > 12) return false;

      this.cookies = state.cookies;
      this.nonce = state.nonce || null;
      this.userId = state.userId || null;
      this.gwtPermutation = state.gwtPermutation || DEFAULT_GWT_PERMUTATION;
      this.gwtHeader = state.gwtHeader || DEFAULT_GWT_HEADER;

      // Validate by generating a token
      const token = await this._generateAuthToken();
      return !!token;
    } catch {
      return false;
    }
  }

  // ── Auth steps ─────────────────────────────────────────────────────────────

  private async getAntiCsrf(): Promise<string> {
    const resp = await fetch(LOGIN_HTML_URL, {
      headers: { "User-Agent": "cronometer-mcp/1.0" },
    });
    if (!resp.ok) throw new Error(`Login page fetch failed: ${resp.status}`);
    this.extractCookies(resp.headers); // capture any session cookies set on the login page
    const html = await resp.text();
    const match = html.match(/name="anticsrf"\s+value="([^"]+)"/);
    if (!match) throw new Error("Could not find anti-CSRF token on login page");
    return match[1];
  }

  private async loginWithCsrf(anticsrf: string): Promise<void> {
    const body = new URLSearchParams({ anticsrf, username: this.username, password: this.password });
    const resp = await fetch(LOGIN_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "cronometer-mcp/1.0",
        Cookie: this.cookieHeader(), // must include session cookie from login page GET
      },
      body: body.toString(),
    });
    if (!resp.ok) throw new Error(`Login POST failed: ${resp.status}`);
    this.extractCookies(resp.headers);

    const result = await resp.json() as { error?: string; success?: boolean; redirect?: string };
    if (result.error) throw new Error(`Login failed: ${result.error}`);
    if (!result.success && !result.redirect) {
      throw new Error(`Login failed: unexpected response ${JSON.stringify(result)}`);
    }

    this.nonce = this.cookies["sesnonce"] ?? null;
    if (!this.nonce) throw new Error("Login succeeded but no sesnonce cookie received");
  }

  private async discoverGwtHashes(): Promise<void> {
    try {
      const nocacheResp = await fetch(GWT_NOCACHE_JS_URL);
      if (!nocacheResp.ok) return;
      const js = await nocacheResp.text();
      const permMatch = js.match(/='([A-F0-9]{32})'/);
      if (!permMatch) return;
      const permutation = permMatch[1];

      const cacheUrl = `https://cronometer.com/cronometer/${permutation}.cache.js`;
      const cacheResp = await fetch(cacheUrl);
      if (!cacheResp.ok) {
        this.gwtPermutation = permutation;
        return;
      }
      const cacheJs = await cacheResp.text();
      const headerMatch = cacheJs.match(/'app','([A-F0-9]{32})'/);
      if (!headerMatch) {
        this.gwtPermutation = permutation;
        return;
      }
      this.gwtPermutation = permutation;
      this.gwtHeader = headerMatch[1];
    } catch {
      // fall back to hardcoded defaults
    }
  }

  private async gwtAuthenticate(): Promise<void> {
    const body =
      `7|0|5|https://cronometer.com/cronometer/|${this.gwtHeader}|` +
      `com.cronometer.shared.rpc.CronometerService|authenticate|` +
      `java.lang.Integer/3438268394|1|2|3|4|1|5|5|-300|`;

    const resp = await this.rawGwtPost(body); // rawGwtPost already calls extractCookies
    const text = await resp.text();
    const match = text.match(/OK\[(\d+),/);
    if (!match) throw new Error(`GWT authenticate failed to extract user ID. Response: ${text.slice(0, 200)}`);
    this.userId = match[1];

    // Refresh nonce from cookies after GWT auth
    const newNonce = this.cookies["sesnonce"];
    if (newNonce) this.nonce = newNonce;
  }

  private async rawGwtPost(body: string): Promise<Response> {
    const resp = await fetch(GWT_BASE_URL, {
      method: "POST",
      headers: {
        "content-type": DEFAULT_GWT_CONTENT_TYPE,
        "x-gwt-module-base": DEFAULT_GWT_MODULE_BASE,
        "x-gwt-permutation": this.gwtPermutation,
        Cookie: this.cookieHeader(),
      },
      body,
    });
    if (!resp.ok) throw new Error(`GWT POST failed: ${resp.status}`);
    this.extractCookies(resp.headers);
    return resp;
  }

  private async _generateAuthToken(): Promise<string> {
    const body =
      `7|0|8|https://cronometer.com/cronometer/|${this.gwtHeader}|` +
      `com.cronometer.shared.rpc.CronometerService|generateAuthorizationToken|` +
      `java.lang.String/2004016611|I|com.cronometer.shared.user.AuthScope/2065601159|` +
      `${this.nonce ?? ""}|1|2|3|4|4|5|6|6|7|8|${this.userId ?? ""}|3600|7|2|`;

    const resp = await this.rawGwtPost(body);
    const text = await resp.text();
    const match = text.match(/"([^"]+)"/);
    if (!match) throw new Error(`Failed to extract auth token. Response: ${text.slice(0, 200)}`);
    return match[1];
  }

  // ── Public auth entry point ────────────────────────────────────────────────

  async authenticate(): Promise<void> {
    if (this.authenticated) return;
    if (await this.restoreSession()) {
      this.authenticated = true;
      return;
    }
    await this.discoverGwtHashes();
    const anticsrf = await this.getAntiCsrf();
    await this.loginWithCsrf(anticsrf);
    await this.gwtAuthenticate();
    this.authenticated = true;
    await this.saveSession();
  }

  // ── Export (backbone of all read tools) ───────────────────────────────────

  async exportRaw(exportType: string, start?: Date, end?: Date): Promise<string> {
    await this.authenticate();
    const token = await this._generateAuthToken();

    const startStr = (start ?? new Date()).toISOString().slice(0, 10);
    const endStr = (end ?? new Date()).toISOString().slice(0, 10);
    const generate = EXPORT_TYPES[exportType] ?? exportType;

    const url = new URL(EXPORT_URL);
    url.searchParams.set("nonce", token);
    url.searchParams.set("generate", generate);
    url.searchParams.set("start", startStr);
    url.searchParams.set("end", endStr);

    const resp = await fetch(url.toString(), {
      headers: {
        Cookie: this.cookieHeader(),
        "sec-fetch-dest": "document",
        "sec-fetch-mode": "navigate",
        "sec-fetch-site": "same-origin",
      },
    });
    if (!resp.ok) throw new Error(`Export ${exportType} failed: ${resp.status}`);
    this.extractCookies(resp.headers);
    return resp.text();
  }

  async exportParsed(exportType: string, start?: Date, end?: Date): Promise<Record<string, string>[]> {
    const raw = await this.exportRaw(exportType, start, end);
    const result = Papa.parse<Record<string, string>>(raw, {
      header: true,
      skipEmptyLines: true,
    });
    return result.data;
  }

  async getFoodLog(start?: Date, end?: Date): Promise<Record<string, string>[]> {
    return this.exportParsed("servings", start, end);
  }

  async getDailySummary(start?: Date, end?: Date): Promise<Record<string, string>[]> {
    return this.exportParsed("daily_summary", start, end);
  }

  // ── GWT-RPC call helper ────────────────────────────────────────────────────

  private async gwtPost(body: string): Promise<string> {
    const resp = await this.rawGwtPost(body);
    const text = await resp.text();
    if (!text.startsWith("//OK")) throw new Error(`GWT-RPC failed. Response: ${text.slice(0, 300)}`);
    return text;
  }

  // ── Food search ────────────────────────────────────────────────────────────

  async findFoods(query: string, maxResults = 50): Promise<FoodSearchResult[]> {
    await this.authenticate();
    const body =
      `7|0|12|https://cronometer.com/cronometer/|${this.gwtHeader}|` +
      `com.cronometer.shared.rpc.CronometerService|findFoods|` +
      `java.lang.String/2004016611|I|[Lcom.cronometer.shared.foods.FoodSource;/3597302983|` +
      `com.cronometer.shared.foods.FoodSearchTabSelection/1776179901|Z|${this.nonce ?? ""}|` +
      `${query.toUpperCase()}|com.cronometer.shared.foods.FoodSource/4236433762|` +
      `1|2|3|4|8|5|5|6|7|6|5|8|9|10|11|${maxResults}|7|1|12|0|0|0|8|0|0|`;
    const raw = await this.gwtPost(body);
    return CronometerClient.parseFindFoods(raw);
  }

  // ── GWT string-table parsing helpers ──────────────────────────────────────

  private static findStringTableBounds(raw: string): { stOpen: number; stClose: number } | null {
    const closing = ",0,7]";
    if (!raw.endsWith(closing)) return null;
    const stClose = raw.length - closing.length - 1; // index of ']' closing string table
    let depth = 1;
    let pos = stClose - 1;
    let inString = false;
    while (pos >= 0 && depth > 0) {
      const ch = raw[pos];
      if (ch === '"' && (pos === 0 || raw[pos - 1] !== "\\")) {
        inString = !inString;
      } else if (!inString) {
        if (ch === "]") depth++;
        else if (ch === "[") depth--;
      }
      pos--;
    }
    if (depth !== 0) return null;
    return { stOpen: pos + 1, stClose };
  }

  private static extractStringTable(raw: string): string[] | null {
    const bounds = CronometerClient.findStringTableBounds(raw);
    if (!bounds) return null;
    try {
      return JSON.parse(raw.slice(bounds.stOpen, bounds.stClose + 1)) as string[];
    } catch {
      return null;
    }
  }

  static parseFindFoods(raw: string): FoodSearchResult[] {
    if (!raw.startsWith("//OK[")) return [];

    const bounds = CronometerClient.findStringTableBounds(raw);
    if (!bounds) return [];
    const stringTable = CronometerClient.extractStringTable(raw);
    if (!stringTable) return [];

    // Find SearchHit type index (1-based)
    let searchhitTypeIdx: number | null = null;
    for (let i = 0; i < stringTable.length; i++) {
      if (!stringTable[i].startsWith("[") && stringTable[i].includes("SearchHit") && searchhitTypeIdx === null) {
        searchhitTypeIdx = i + 1;
      }
    }
    if (searchhitTypeIdx === null) return [];

    // Tokenize data section (integers only in findFoods)
    const dataSection = raw.slice(5, bounds.stOpen).replace(/,$/, "");
    if (!dataSection) return [];

    const tokens: number[] = [];
    for (const part of dataSection.split(",")) {
      const t = part.trim();
      if (!t) continue;
      const n = parseInt(t, 10);
      tokens.push(isNaN(n) ? -1_000_000_000 : n);
    }

    // Each SearchHit has 9 fields before its type ref:
    //   i-9: score, i-8: flags, i-7: name_ref, i-6: food_id,
    //   i-5: measure_desc_ref, i-4: locale_ref, i-3: food_source_id,
    //   i-2: popularity, i-1: keywords_ref, i: <SearchHit type ref>
    const results: FoodSearchResult[] = [];
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i] !== searchhitTypeIdx || i < 9) continue;

      const nameRef = tokens[i - 7];
      const foodId = tokens[i - 6];
      const measureDescRef = tokens[i - 5];
      const foodSourceId = tokens[i - 3];
      const score = tokens[i - 9];

      const name = nameRef >= 1 && nameRef <= stringTable.length ? stringTable[nameRef - 1] : null;
      if (!name) continue;
      // Skip GWT class descriptor false positives
      if (name.includes("/") && name.split("/")[0].includes(".")) continue;

      const measureDesc =
        measureDescRef >= 1 && measureDescRef <= stringTable.length
          ? stringTable[measureDescRef - 1]
          : "";

      results.push({ food_id: foodId, food_source_id: foodSourceId, name, measure_desc: measureDesc, score });
    }
    return results;
  }

  // ── Add / remove serving ──────────────────────────────────────────────────

  async addServing(args: {
    foodId: number;
    foodSourceId: number;
    measureId: number;
    quantity: number;
    weightGrams: number;
    day: Date;
    diaryGroup?: number; // 1=Breakfast 2=Lunch 3=Dinner 4=Snacks
  }): Promise<AddServingResult> {
    await this.authenticate();

    let measureId = args.measureId === 0 ? UNIVERSAL_MEASURE_ID : args.measureId;
    const diaryGroup = args.diaryGroup ?? 1;
    // Encode diary group into high 16 bits of measure_id
    const encodedMeasure = (diaryGroup << 16) | (measureId & 0xffff);

    const d = args.day;
    const fmt = (n: number) => (n === Math.floor(n) ? String(Math.floor(n)) : String(n));

    const body =
      `7|0|12|https://cronometer.com/cronometer/|${this.gwtHeader}|` +
      `com.cronometer.shared.rpc.CronometerService|updateDiary|` +
      `java.lang.String/2004016611|I|java.util.List|${this.nonce ?? ""}|` +
      `java.util.Collections$SingletonList/1586180994|` +
      `com.cronometer.shared.entries.changes.AddEntryChange/3949104564|` +
      `com.cronometer.shared.entries.models.Serving/2553599101|` +
      `com.cronometer.shared.entries.models.Day/782579793|` +
      `1|2|3|4|3|5|6|7|8|${this.userId ?? ""}|9|10|1|1|11|12|` +
      `${d.getDate()}|${d.getMonth() + 1}|${d.getFullYear()}|` +
      `${fmt(args.quantity)}|${diaryGroup}|0|${encodedMeasure}|0|0|` +
      `${fmt(args.weightGrams)}|${args.foodSourceId}|A|${args.foodId}|0|1|`;

    const raw = await this.gwtPost(body);

    // Response: //OK[0,0,{food_id},"{serving_id}",{food_source_id},...
    const match = raw.match(/\d+,\d+,(\d+),"([^"]+)",(\d+),/);
    if (!match) throw new Error(`Could not parse updateDiary response: ${raw.slice(0, 200)}`);

    return {
      serving_id: match[2],
      food_id: parseInt(match[1], 10),
      food_source_id: parseInt(match[3], 10),
    };
  }

  async removeServing(servingId: string): Promise<void> {
    await this.authenticate();
    const body =
      `7|0|8|https://cronometer.com/cronometer/|${this.gwtHeader}|` +
      `com.cronometer.shared.rpc.CronometerService|removeServing|` +
      `java.lang.String/2004016611|J|I|${this.nonce ?? ""}|` +
      `1|2|3|4|3|5|6|7|8|${servingId}|${this.userId ?? ""}|`;
    const raw = await this.gwtPost(body);
    if (!raw.includes("//OK")) throw new Error(`removeServing failed: ${raw.slice(0, 200)}`);
  }
}
