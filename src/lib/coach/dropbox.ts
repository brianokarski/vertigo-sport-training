import { Dropbox } from "dropbox";

export type DropboxConfig = {
  dropboxRefreshToken: string;
  dropboxAppKey: string;
  dropboxAppSecret: string;
  coachRoot: string;
};

// The Dropbox SDK calls res.buffer() (node-fetch API) on downloads outside the
// browser. Native fetch doesn't have it, so add it when missing.
const dropboxFetch: typeof fetch = async (input, init) => {
  const res = await fetch(input, init);
  const r = res as Response & { buffer?: () => Promise<Buffer> };
  if (typeof r.buffer !== "function") {
    r.buffer = async () => Buffer.from(await res.arrayBuffer());
  }
  return res;
};

export class CoachDropbox {
  private client: Dropbox;
  readonly coachRoot: string;

  constructor(config: DropboxConfig) {
    this.client = new Dropbox({
      refreshToken: config.dropboxRefreshToken,
      clientId: config.dropboxAppKey,
      clientSecret: config.dropboxAppSecret,
      fetch: dropboxFetch,
    });
    this.coachRoot = config.coachRoot;
  }

  async download(path: string): Promise<string> {
    const response = await this.client.filesDownload({ path });
    const result = response.result as { fileBlob?: Blob; fileBinary?: Buffer };
    if (result.fileBlob) {
      return await result.fileBlob.text();
    }
    if (result.fileBinary) {
      return result.fileBinary.toString("utf-8");
    }
    throw new Error(`Dropbox download returned no content for ${path}`);
  }

  async upload(path: string, contents: string): Promise<void> {
    await this.client.filesUpload({
      path,
      contents,
      mode: { ".tag": "overwrite" },
      autorename: false,
      mute: true,
    });
  }

  async append(path: string, contents: string): Promise<void> {
    let existing = "";
    try {
      existing = await this.download(path);
    } catch (err: unknown) {
      const e = err as { status?: number; error?: { error_summary?: string } };
      const isNotFound = e.status === 409 || e.error?.error_summary?.includes("path/not_found");
      if (!isNotFound) throw err;
    }
    await this.upload(path, existing + contents);
  }

  async listFolder(path: string): Promise<string[]> {
    const entries: string[] = [];
    let cursor: string | undefined;
    do {
      const response = cursor
        ? await this.client.filesListFolderContinue({ cursor })
        : await this.client.filesListFolder({ path });
      const result = response.result;
      for (const entry of result.entries) {
        if (entry[".tag"] === "file" && entry.name) entries.push(entry.name);
      }
      cursor = result.has_more ? result.cursor : undefined;
    } while (cursor);
    return entries;
  }
}
