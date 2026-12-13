"use client";

import Link from "next/link";
import { useState } from "react";

type ConnectResult = {
  url: string;
  athleteId: string;
  athleteName: string | null;
  toolCount: number;
};

const capabilities = [
  {
    title: "Reads your training",
    status: "Read",
    description: "Everything intervals.icu knows about your running, in plain units your coach can reason about.",
    items: [
      "Activities + laps",
      "Time in zones",
      "HR / pace streams",
      "Wellness + sleep",
      "CTL / ATL / TSB",
      "Best efforts",
      "Weekly totals",
      "Zones + thresholds",
      "Shoe mileage",
    ],
  },
  {
    title: "Writes to your calendar",
    status: "Write",
    description: "Builds structured workouts that sync to Garmin, or a whole training plan at once. Asks before changing anything.",
    items: [
      "Full training plans",
      "Create workouts",
      "Edit / delete workouts",
      "Replace a week",
      "Calendar notes",
      "Log wellness",
      "Rename activities",
    ],
  },
  {
    title: "Knows the methods",
    status: "Knowledge",
    description: "The same methodology docs and coaching procedures behind DreamLab.",
    items: ["Hal Higdon", "Pfitzinger", "SWAP", "Daniels", "80/20", "Runner strength", "Workout syntax", "Weekly review", "Readiness"],
  },
];

const inputClass =
  "w-full border border-dashed border-neutral-300 bg-transparent px-3 py-2 text-sm outline-none transition-colors focus:border-neutral-900 placeholder:text-neutral-400";
const inputErrorClass =
  "w-full border border-dashed border-red-400 bg-red-50 px-3 py-2 text-sm outline-none transition-colors focus:border-red-600 placeholder:text-neutral-400";
const navButtonClass =
  "heading-lg text-[12px] px-4 py-2 border border-neutral-200 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white transition-all";

function StepNumber({ n }: { n: string }) {
  return (
    <span
      className="inline-flex items-center justify-center w-6 h-6 border border-neutral-900 text-[11px] mr-3"
      style={{ fontFamily: "var(--font-mono)" }}
    >
      {n}
    </span>
  );
}

export default function ConnectPage() {
  const [apiKey, setApiKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ConnectResult | null>(null);
  const [copied, setCopied] = useState(false);

  async function generate() {
    if (!apiKey.trim()) {
      setError("Paste your intervals.icu API key");
      return;
    }
    setBusy(true);
    setError(null);
    setResult(null);
    setCopied(false);
    try {
      const res = await fetch("/api/connect", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ apiKey }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Something went wrong");
      setResult(json as ConnectResult);
      setApiKey("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!result) return;
    await navigator.clipboard.writeText(result.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      {/* Header */}
      <header className="py-6 px-6 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-[22px] tracking-tight text-neutral-900 hover:opacity-70 transition-opacity">
            <span className="heading-lg">VERTIGO</span>
            <span className="inline-block w-4"></span>
            <span style={{ fontFamily: "'Van Dijk', serif", fontWeight: 400, fontStyle: "italic" }}>sport</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/knowledge" className={navButtonClass}>
              Knowledge Base
            </Link>
            <Link href="/" className={navButtonClass}>
              ← Back to Generator
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Hero */}
        <div className="py-12 mb-12 text-center">
          <h1 className="heading-xl text-4xl md:text-5xl lg:text-6xl mb-4">Connect Claude</h1>
          <p className="text-neutral-500 text-lg max-w-3xl mx-auto">
            Plug your Intervals.icu into Claude.<br />
            A coach that reads your training and builds workouts on your calendar.
          </p>
        </div>

        <div className="max-w-2xl mx-auto space-y-12">
          {/* Step 1 */}
          <section>
            <div className="flex items-center mb-6">
              <StepNumber n="1" />
              <div className="label-uppercase">Generate your connector link</div>
            </div>

            <label className="label-uppercase block mb-2">Intervals.icu API Key</label>
            <input
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                setError(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && generate()}
              placeholder="Paste API key"
              className={error ? inputErrorClass : inputClass}
              style={{ fontFamily: "var(--font-mono)" }}
            />
            <p className="text-[10px] text-neutral-400 mt-1">
              Find it at{" "}
              <a href="https://intervals.icu/settings" target="_blank" rel="noopener noreferrer" className="underline">
                intervals.icu/settings
              </a>{" "}
              → Developer Settings → API Key. Paste it only here — never into a chat.
            </p>

            <div className="pt-6">
              <button
                type="button"
                onClick={generate}
                disabled={busy}
                className="heading-lg w-full py-4 text-[15px] bg-neutral-900 text-white hover:bg-neutral-800 transition-colors disabled:opacity-50"
              >
                {busy ? "Checking key..." : "Generate Connector Link"}
              </button>

              {error && <div className="mt-4 py-3 px-4 bg-red-50 text-red-700 text-sm">{error}</div>}
            </div>

            {result && (
              <div className="mt-6 border border-green-200">
                <div className="p-4 border-b border-green-100 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                    <span className="text-sm font-medium">
                      Connected as {result.athleteName ?? result.athleteId}
                    </span>
                  </div>
                  <span
                    className="inline-flex items-center px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide border bg-green-100 text-green-700 border-green-300"
                  >
                    {result.toolCount} tools
                  </span>
                </div>
                <div className="p-4 bg-neutral-50">
                  <div className="label-uppercase mb-2">Your Connector URL</div>
                  <div className="flex items-stretch gap-2">
                    <code
                      className="flex-1 min-w-0 px-3 py-2 text-[11px] bg-white border border-neutral-200 text-neutral-600 truncate"
                      style={{ fontFamily: "var(--font-mono)" }}
                      title={result.url}
                    >
                      {result.url}
                    </code>
                    <button
                      type="button"
                      onClick={copy}
                      className="heading-lg h-auto px-4 text-[12px] border border-neutral-200 bg-white hover:border-neutral-900 hover:bg-neutral-900 hover:text-white transition-all"
                    >
                      {copied ? "Copied ✓" : "Copy"}
                    </button>
                  </div>
                  <p className="text-[10px] text-neutral-400 mt-2">
                    This link is your key. Keep it private, like a password.
                  </p>
                </div>
              </div>
            )}
          </section>

          <div className="divider" />

          {/* Step 2 */}
          <section>
            <div className="flex items-center mb-6">
              <StepNumber n="2" />
              <div className="label-uppercase">Add it to Claude</div>
            </div>
            <div className="border border-neutral-200">
              {[
                ["Open Claude", <>On the web at <span style={{ fontFamily: "var(--font-mono)" }}>claude.ai</span> or the desktop app.</>],
                ["Settings → Connectors", <>Choose <strong>Add custom connector</strong>.</>],
                ["Name it + paste the link", <>Call it <strong>VertigoMCP</strong>, paste your connector URL, and leave OAuth blank.</>],
                ["Turn it on and say hi", <>Enable it from the tools menu in a new chat and say hey. Your coach opens with a snapshot of your training and a rundown of what it can do. It syncs to the Claude phone app too.</>],
              ].map(([title, body], i) => (
                <div key={i} className={`p-4 flex gap-4 ${i > 0 ? "border-t border-neutral-100" : ""}`}>
                  <span className="label-uppercase pt-0.5 w-6 shrink-0">0{i + 1}</span>
                  <div>
                    <div className="text-sm font-medium text-neutral-900">{title}</div>
                    <div className="text-xs text-neutral-500 mt-0.5">{body}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 p-4 bg-neutral-50 border border-neutral-200">
              <div className="label-uppercase mb-2">Try asking</div>
              <div className="flex flex-wrap gap-2">
                {["Hey — what can you do?", "How did my long run go?", "Am I recovered enough for intervals?", "Build me a Hal Higdon half plan", "What are my HR zones?"].map((q) => (
                  <span
                    key={q}
                    className="px-2 py-1 text-[11px] bg-white text-neutral-600 border border-neutral-200"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {q}
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>

        <div className="divider my-16" />

        {/* Capabilities */}
        <section className="mb-16">
          <h2 className="heading-lg text-2xl mb-2">What Your Coach Can Do</h2>
          <p className="text-neutral-500 mb-8">Live access to your intervals.icu, plus the DreamLab knowledge base.</p>
          <div className="grid md:grid-cols-3 gap-6">
            {capabilities.map((c) => (
              <div key={c.title} className="flex flex-col border border-neutral-200 hover:border-neutral-400 transition-colors">
                <div className="p-6 border-b border-neutral-100">
                  <div className="label-uppercase mb-2">{c.status}</div>
                  <h3 className="heading-lg text-lg mb-2">{c.title}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{c.description}</p>
                </div>
                <div className="flex-1 p-6 bg-neutral-50 flex flex-wrap content-start gap-2">
                  {c.items.map((item) => (
                    <span
                      key={item}
                      className="px-2 py-1 text-[11px] bg-white text-neutral-600 border border-neutral-200"
                      style={{ fontFamily: "var(--font-mono)" }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="divider mb-12" />

        {/* Privacy */}
        <section>
          <h2 className="heading-lg text-2xl mb-2">Your Key, Your Data</h2>
          <p className="text-neutral-500 mb-8">How the connection works.</p>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="border border-neutral-200 p-6">
              <div className="heading-lg text-lg mb-3">Nothing stored</div>
              <p className="text-sm text-neutral-600">
                Your API key is encrypted into your link and never saved on our server. Each request goes straight to
                intervals.icu.
              </p>
            </div>
            <div className="border border-neutral-200 p-6">
              <div className="heading-lg text-lg mb-3">Asks before writing</div>
              <p className="text-sm text-neutral-600">
                Workout and activity changes are proposed in chat first. Wellness logs and notes are written when you
                report them.
              </p>
            </div>
            <div className="border border-neutral-200 p-6">
              <div className="heading-lg text-lg mb-3">Revoke anytime</div>
              <p className="text-sm text-neutral-600">
                Regenerate your API key in intervals.icu and the old link stops working. Then make a new one here.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with Brand Banner */}
      <footer className="relative mt-24 h-[400px] w-full overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/1.jpg')" }} />
        <div className="relative h-full flex flex-col justify-between py-10">
          <div className="text-center">
            <div className="text-[22px] tracking-tight text-white">
              <span className="heading-lg">VERTIGO</span>
              <span className="inline-block w-4"></span>
              <span style={{ fontFamily: "'Van Dijk', serif", fontWeight: 400, fontStyle: "italic" }}>sport</span>
            </div>
          </div>
          <div className="text-center pb-2">
            <p className="heading-lg text-[12px] text-white">P.OSITIVE M.ENTAL A.TTITUDE</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
