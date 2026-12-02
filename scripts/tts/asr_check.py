#!/usr/bin/env python3
"""Speech-recognition check for the voice pipeline (owner rule, 19 Nov 2026: every voiceover line
is checked against its script before render). Reads a WAV on stdin, the language as argv[1]
(hi-IN | en-IN), prints the transcript. Used as TTS_ASR_COMMAND.

  .venv/bin/pip install faster-whisper   # model size via ASR_MODEL (default: small)
"""
import os, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

def main() -> int:
    lang = (sys.argv[1] if len(sys.argv) > 1 else "hi-IN").split("-")[0]
    raw = sys.stdin.buffer.read()
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "pipe:0", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], input=raw, capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    model = WhisperModel(os.environ.get("ASR_MODEL", "small"), device="cpu", compute_type="int8")
    segments, _ = model.transcribe(audio, language=lang)
    print(" ".join(s.text.strip() for s in segments))
    return 0

if __name__ == "__main__":
    sys.exit(main())
