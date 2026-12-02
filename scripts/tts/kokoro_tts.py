#!/usr/bin/env python3
"""Open-source speech runner for the site's "command" voice provider (src/lib/voice/providers.ts).

Kokoro-82M (Apache-2.0 weights) through kokoro-onnx. Reads one JSON request on stdin:
  {"text": "...", "lang": "hi-IN" | "en-IN", "gender": "female" | "male", "speed": 1.0}
and writes a 16-bit PCM WAV to stdout. Exit code is non-zero on any failure.

Setup (on a render runner, never in the web container):
  python3 -m venv .venv && .venv/bin/pip install kokoro-onnx soundfile
  download kokoro-v1.0.int8.onnx + voices-v1.0.bin into $KOKORO_DIR
  TTS_PROVIDERS=command TTS_COMMAND=".venv/bin/python -I scripts/tts/kokoro_tts.py"

Kokoro has Hindi voices (hf_alpha, hf_beta, hm_omega, hm_psi) but no Indian-English voice:
English lines are read by a Hindi voice through the British-English phonemizer (en-gb), which
an ASR check on 2 Dec 2026 transcribed word for word; with the Hindi phonemizer the same voice
read digits in Hindi and added filler sounds. hm_omega garbled English words, so male English
uses hm_psi. For international English a cloud voice (Polly Kajal / Google en-IN) still sounds
more natural.
"""
import io, json, os, sys

VOICES = {
    ("hi-IN", "female"): "hf_alpha",
    ("hi-IN", "male"): "hm_psi",
    ("en-IN", "female"): "hf_alpha",
    ("en-IN", "male"): "hm_psi",
}

def main() -> int:
    req = json.load(sys.stdin)
    text = str(req.get("text", "")).strip()
    if not text:
        print("empty text", file=sys.stderr)
        return 2
    lang = req.get("lang", "hi-IN")
    gender = req.get("gender", "female")
    speed = float(req.get("speed", 1.0))
    if not 0.7 <= speed <= 1.3:
        print("speed out of range", file=sys.stderr)
        return 2
    import numpy as np
    import soundfile as sf
    from kokoro_onnx import Kokoro
    d = os.environ.get("KOKORO_DIR", "kokoro")
    k = Kokoro(os.path.join(d, "kokoro-v1.0.int8.onnx"), os.path.join(d, "voices-v1.0.bin"))
    voice = VOICES.get((lang, gender), "hf_alpha")
    samples, rate = k.create(text, voice=voice, speed=speed, lang="hi" if lang == "hi-IN" else "en-gb")
    buf = io.BytesIO()
    sf.write(buf, np.asarray(samples), rate, format="WAV", subtype="PCM_16")
    sys.stdout.buffer.write(buf.getvalue())
    return 0

if __name__ == "__main__":
    sys.exit(main())
