"""Render a blog post to audio with Kokoro (open-source TTS that runs on this Mac).

    npm run audio -- <slug> [voice] [speed]
    e.g. npm run audio -- can-ai-be-a-better-doctor am_michael 1.0

Writes
    public/audio/<slug>.m4a      the narration (AAC, plays in every browser)
    src/data/audio/<slug>.json   when each paragraph starts/ends + waveform peaks, for the player

First run only: npm run audio:setup (makes .venv-tts and downloads the ~115 MB model).
"""

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parents[2]
MODELS = ROOT / "scripts/tts/models"

# Words the voice gets wrong, spelled the way they should sound.
SAY = {
    r"\bAMIE\b": "Amy",
    r"\bPaLM 2\b": "Palm 2",
    r"\bRAG\b": "rag",
    r"\bLLMs\b": "L L Ms",
    r"\bLLM\b": "L L M",
    r"\bChatGPT\b": "Chat G P T",
    r"\bDeepMind\b": "Deep Mind",
    r"\barXiv\b": "archive",
    r"\besmGFP\b": "E S M G F P",
    r"\bESM3\b": "E S M 3",
    r"\bpLDDT\b": "P L D D T",
    r"\bGPT\b": "G P T",
    r"\bDNA\b": "D N A",
    r"\bBridgeRNA\b": "Bridge R N A",
    r"\bRNA\b": "R N A",
    r"\bARCHS4\b": "arch S four",
    r"\bTCGA\b": "T C G A",
    r"\bPCA\b": "P C A",
    r"\bTPM\b": "T P M",
    r"\bOSDR\b": "O S D R",
    r"\bNIH\b": "N I H",
    r"\bFDA\b": "F D A",
    r"\bMGI\b": "M G I",
    r"\bIDx-DR\b": "I D X, D R",
    r"\bCSVs\b": "C S Vs",
    r"\bc-index\b": "C index",
    r"\bBulkFormer\b": "Bulk Former",
}

GAP_SENTENCE = 0.28
GAP_BLOCK = 0.55
GAP_HEADING = 0.8
PEAKS = 56


def plain(md: str) -> str:
    s = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", md)  # images
    s = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)  # links -> text
    s = re.sub(r"`([^`]*)`", r"\1", s)
    s = re.sub(r"(\*\*|__|\*|_)(.+?)\1", r"\2", s)
    s = re.sub(r"<[^>]+>", "", s)
    s = s.replace("—", ", ").replace("–", ", ")
    return re.sub(r"\s+", " ", s).strip()


def spoken(text: str) -> str:
    for pat, rep in SAY.items():
        text = re.sub(pat, rep, text)
    return text


def blocks(body: str):
    """Yield (kind, text) in the same order the page renders p / h2 / h3 / blockquote / li.
    Everything after a closing `---` (the paper credit) gets an index but is not read."""
    out, footer = [], False
    body = re.sub(r"```.*?```", "", body, flags=re.S)  # code isn't read and isn't counted
    for chunk in re.split(r"\n\s*\n", body.strip()):
        c = chunk.strip()
        if not c:
            continue
        # .mdx: imports and figure components render as <figure>, which the player skips too
        if c.startswith(("import ", "export ", "<")):
            continue
        if re.fullmatch(r"(-{3,}|\*{3,})", c):
            footer = True
            continue
        if c.startswith("#"):
            level = len(c) - len(c.lstrip("#"))
            if level in (2, 3):
                out.append(("h", "" if footer else plain(c.lstrip("#"))))
            continue
        lines = c.splitlines()
        if all(re.match(r"\s*([-*+]|\d+\.)\s", l) for l in lines):
            for l in lines:
                out.append(("li", "" if footer else plain(re.sub(r"^\s*([-*+]|\d+\.)\s", "", l))))
            continue
        if c.startswith(">"):
            out.append(("q", "" if footer else plain(re.sub(r"^>\s?", "", c, flags=re.M))))
            continue
        out.append(("p", "" if footer else plain(c)))
    return out


def sentences(text: str):
    parts = re.findall(r"[^.!?]+[.!?]+[\"'”’)]*|[^.!?]+$", text)
    return [p.strip() for p in parts if p.strip()] or [text]


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    slug = sys.argv[1]
    voice = sys.argv[2] if len(sys.argv) > 2 else "am_michael"
    speed = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
    lang = "en-gb" if voice.startswith("b") else "en-us"

    path = ROOT / f"src/content/blog/{slug}.mdx"
    if not path.exists():
        path = path.with_suffix(".md")
    src = path.read_text()
    m = re.match(r"---\n(.*?)\n---\n(.*)", src, re.S)
    if not m:
        sys.exit("no frontmatter")
    fm, body = m.groups()
    field = lambda k: (re.search(rf'^{k}:\s*"?(.*?)"?\s*$', fm, re.M) or [None, ""])[1]

    k = Kokoro(str(MODELS / "kokoro-v1.0.int8.onnx"), str(MODELS / "voices-v1.0.bin"))
    sr = 24000
    audio: list[np.ndarray] = []
    t = 0.0

    def say(text: str):
        nonlocal t
        samples, rate = k.create(spoken(text), voice=voice, speed=speed, lang=lang)
        assert rate == sr
        audio.append(samples.astype(np.float32))
        t += len(samples) / sr

    def pause(sec: float):
        nonlocal t
        audio.append(np.zeros(int(sr * sec), dtype=np.float32))
        t += sec

    # intro: title + summary, not tied to a paragraph
    say(field("title"))
    pause(0.5)
    say(field("summary"))
    pause(0.9)

    timings = []
    items = blocks(body)
    for i, (kind, text) in enumerate(items):
        if not text:
            timings.append(None)
            continue
        if kind == "h":
            pause(GAP_HEADING - GAP_BLOCK)
        start = round(t, 2)
        for j, s in enumerate(sentences(text)):
            if j:
                pause(GAP_SENTENCE)
            say(s)
        timings.append([start, round(t, 2)])
        pause(GAP_BLOCK)
        print(f"  {i + 1}/{len(items)}  {t:6.1f}s  {text[:60]}")

    wav = np.concatenate(audio)
    wav = wav / max(1e-6, float(np.abs(wav).max())) * 0.92  # even loudness

    # waveform for the player: RMS of each slice, scaled 0.2–1
    sl = np.array_split(wav, PEAKS)
    rms = np.array([float(np.sqrt(np.mean(x**2))) for x in sl])
    peaks = (0.2 + 0.8 * (rms / max(1e-6, rms.max()))).round(3).tolist()

    out_audio = ROOT / f"public/audio/{slug}.m4a"
    out_json = ROOT / f"src/data/audio/{slug}.json"
    out_audio.parent.mkdir(parents=True, exist_ok=True)
    out_json.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        w = Path(tmp) / "a.wav"
        sf.write(w, wav, sr)
        subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "48000", str(w), str(out_audio)], check=True)

    out_json.write_text(json.dumps({
        "src": f"/audio/{slug}.m4a",
        "voice": voice,
        "duration": round(len(wav) / sr, 2),
        "blocks": timings,
        "peaks": peaks,
    }))
    print(f"\n{out_audio.relative_to(ROOT)}  {len(wav) / sr / 60:.1f} min  voice={voice}")


if __name__ == "__main__":
    main()
