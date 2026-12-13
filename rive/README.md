# Rive sources

Rive CLI projects for vertigorunning.com. Each folder is one `.riv`, and the site loads it from `public/rive/`.

| Project | Output | React wrapper | View model (host writes) |
|---|---|---|---|
| `prompt-pill/` | `public/rive/prompt-pill.riv` | `src/components/home/PromptPill.tsx` | `PromptPill`: `prompt` (string, sizes the pill), `typed` (string), `phase` (enum typing / ready / sending / thinking) |
| `mileage-bars/` | `public/rive/mileage-bars.riv` | `src/components/home/RiveMileageBars.tsx` | `MileageBars`: `h1..h12` (0..1 of the tallest week), `c1..c12` (colour), `play` (bool) |
| `readiness/` | `public/rive/readiness.riv` | `src/components/home/RiveReadiness.tsx` | `Readiness`: `sleep`, `hrv`, `rhr`, `form` (strings), `play` (bool) |

The scenes are hand-written RML (`scene.rml`), so edit the RML directly. Each `AGENTS.md` explains the workflow.
Fonts are subsets of the site faces in `assets/fonts/`: Basic Latin and Latin-1 for Walter Neue Normal, Basic Latin for the rest.

## Check

```sh
brew install --cask rive-app/tap/rive-cli   # once
rive rive/prompt-pill --verify
rive inspect rive/prompt-pill --summary
rive rive/prompt-pill --screenshot --advance=1   # build/prompt-pill.png
```

## Build the .riv files

`--publish` is the only command that writes a `.riv` to disk, and it needs a signed-in Rive account.
On a Free workspace the file gets the Rive splash watermark; Cadet or higher does not.
The scenes contain no scripts, so the file isn't signed by the server.

```sh
rive login        # once per machine
for p in prompt-pill mileage-bars readiness; do
  rive rive/$p --publish && cp rive/$p/build/$p.riv public/rive/$p.riv
done
```

Until a `.riv` exists, every wrapper renders its CSS/SVG fallback. A wrapper fetches its file before it loads the runtime, so a missing file costs one 404 and nothing more.
