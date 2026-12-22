"""Create a short, gently voiced instrumental for the student media player."""
from array import array
from math import exp, pi, sin
from pathlib import Path
import subprocess
import tempfile
import wave

RATE = 44100
BEAT = 0.75
SECONDS = 24
OUTPUT = Path(__file__).parent / "assets" / "music.mp3"

# Eight bars. Each melody item gives the beat, MIDI pitch, and note duration.
MELODY = [
    [(0, 67, 1), (1, 69, 1), (2, 71, 2)],
    [(0, 72, 1.5), (1.5, 71, .5), (2, 69, 2)],
    [(0, 67, 1), (1, 66, 1), (2, 64, 2)],
    [(0, 66, 1), (1, 69, 1), (2, 67, 2)],
    [(0, 67, 1), (1, 71, 1), (2, 74, 2)],
    [(0, 72, 1.5), (1.5, 69, .5), (2, 67, 2)],
    [(0, 66, 1), (1, 69, 1), (2, 71, 1), (3, 69, 1)],
    [(0, 67, 3.7)],
]
CHORDS = [
    (43, 55, 59, 62), (48, 55, 60, 64), (40, 55, 59, 64),
    (50, 57, 62, 66), (43, 55, 59, 62), (48, 55, 60, 64),
    (50, 57, 62, 66), (43, 55, 59, 62),
]


def add_note(samples, onset, duration, pitch, amplitude, soft=False):
    first = round(onset * RATE)
    count = min(round(duration * RATE), len(samples) - first)
    frequency = 440 * 2 ** ((pitch - 69) / 12)
    angle_step = 2 * pi * frequency / RATE
    for i in range(count):
        t = i / RATE
        attack = min(1, t / (.12 if soft else .035))
        release = min(1, (duration - t) / .22)
        envelope = attack * max(0, release) * exp(-t * (.45 if soft else 1.25))
        angle = i * angle_step
        tone = sin(angle) + .18 * sin(2 * angle) + .045 * sin(3 * angle)
        samples[first + i] += amplitude * envelope * tone


def main():
    samples = array("d", [0]) * round(SECONDS * RATE)
    for bar, (melody, chord) in enumerate(zip(MELODY, CHORDS)):
        start = bar * 4 * BEAT
        for beat, pitch, length in melody:
            add_note(samples, start + beat * BEAT, length * BEAT + .1, pitch, .16)
        for beat, pitch in zip((0, .9, 2, 2.9), chord):
            add_note(samples, start + beat * BEAT, 1.12, pitch, .058, soft=True)

    pcm = array("h")
    for i, value in enumerate(samples):
        t = i / RATE
        fade = min(1, t / .18, (SECONDS - t) / .85)
        pcm.append(round(max(-1, min(1, value * fade)) * 32767))

    OUTPUT.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        source = Path(tmp) / "music.wav"
        with wave.open(str(source), "wb") as wav:
            wav.setnchannels(1)
            wav.setsampwidth(2)
            wav.setframerate(RATE)
            wav.writeframes(pcm.tobytes())
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-i", str(source),
             "-codec:a", "libmp3lame", "-b:a", "64k", str(OUTPUT)],
            check=True,
        )


if __name__ == "__main__":
    main()
