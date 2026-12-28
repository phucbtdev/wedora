"""Soạn và thu nhạc nền cho các mẫu thiệp. Giai điệu do Wedora tự viết, nên không vướng bản quyền.

Cần có: fluidsynth, ffmpeg và bộ tiếng Fluid R3 GM (giấy phép MIT).
    apt-get install fluidsynth fluid-soundfont-gm ffmpeg
    python3 scripts/compose-music.py
"""
import random
import struct
import subprocess
import tempfile
from pathlib import Path

SOUNDFONT = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
OUT = Path(__file__).resolve().parent.parent / "public" / "nhac"
TICKS = 480
STEPS = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
CHORDS = {
    "D": "D3 A3 F#4", "Bm": "B2 F#3 D4", "G": "G2 D3 B3", "A": "A2 E3 C#4", "Em": "E3 B3 G4", "F#m": "F#2 C#3 A3", "C": "C3 G3 E4",
    "Eb": "Eb2 Bb2 G3", "Cm": "C3 G3 Eb4", "Ab": "Ab2 Eb3 C4", "Bb": "Bb2 F3 D4", "Gm": "G2 D3 Bb3", "Fm": "F2 C3 Ab3",
}


def pitch(name):
    return 12 * (int(name[-1]) + 1) + STEPS[name[0]] + name.count("#") - name.count("b")


class Part:
    """Một nhạc cụ; mỗi nốt là (phách bắt đầu, độ dài, cao độ, lực)."""

    def __init__(self, program, volume, pan=64):
        self.program, self.volume, self.pan, self.notes = program, volume, pan, []

    def add(self, start, length, note, velocity):
        self.notes.append((start, length, pitch(note) if isinstance(note, str) else note, velocity))

    def melody(self, start, text, velocity, octave=0):
        for item in text.replace("|", " ").split():
            name, length = item.split(":")
            if name != "-":
                self.add(start, float(length) * 1.05, pitch(name) + 12 * octave, velocity)
            start += float(length)
        return start


def tones(chord):
    return [pitch(n) for n in CHORDS[chord].split()]


def varlen(n):
    out = [n & 0x7F]
    while n := n >> 7:
        out.insert(0, n & 0x7F | 0x80)
    return bytes(out)


def track(events):
    data, now = b"", 0
    for tick, message in sorted(events, key=lambda e: (e[0], e[1][0] & 0xF0 == 0x90)):
        data += varlen(tick - now) + message
        now = tick
    data += b"\x00\xff\x2f\x00"
    return b"MTrk" + struct.pack(">I", len(data)) + data


def write(name, bpm, parts, beats):
    # Lệch nhịp và lực một chút cho giống người chơi; hạt giống cố định để thu lại vẫn ra đúng bản cũ.
    rng = random.Random(name)
    tracks = [track([(0, b"\xff\x51\x03" + int(60_000_000 / bpm).to_bytes(3, "big"))])]
    for channel, part in enumerate(parts):
        events = [(0, bytes([0xC0 | channel, part.program])), (0, bytes([0xB0 | channel, 7, part.volume])), (0, bytes([0xB0 | channel, 10, part.pan])), (0, bytes([0xB0 | channel, 91, 70]))]
        for start, length, note, velocity in part.notes:
            on = max(0, int((start + rng.uniform(-0.012, 0.018)) * TICKS))
            strength = max(1, min(127, velocity + rng.randint(-6, 6)))
            events += [(on, bytes([0x90 | channel, note, strength])), (on + int(length * TICKS), bytes([0x80 | channel, note, 0]))]
        tracks.append(track(events))
    with tempfile.TemporaryDirectory() as tmp:
        mid, wav = Path(tmp, "a.mid"), Path(tmp, "a.wav")
        mid.write_bytes(b"MThd" + struct.pack(">IHHH", 6, 1, len(tracks), TICKS) + b"".join(tracks))
        subprocess.run(["fluidsynth", "-ni", "-g", "0.5", "-r", "44100", "-F", wav, SOUNDFONT, mid], check=True, capture_output=True)
        # Ngân thêm vài giây rồi nhỏ dần, để khi lặp lại nghe như nghỉ một nhịp.
        end = beats * 60 / bpm + 3
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-t", str(end), "-af", f"afade=t=out:st={end - 3}:d=3,loudnorm=I=-19:TP=-2:LRA=9", "-ar", "44100", "-b:a", "80k", "-map_metadata", "-1", OUT / f"{name}.mp3"], check=True)


def tram_nam():
    zither, harp, flute, strings = Part(107, 100, 54), Part(46, 70, 80), Part(73, 62, 70), Part(48, 44)
    chords = "D D D Bm G A D Bm Em A G A F#m Bm G Em A A D D".split()
    for bar, chord in enumerate(chords):
        low, mid, high = tones(chord)
        for i, note in enumerate([low, mid, high, mid + 12, high, mid, high, mid]):
            harp.add(bar * 4 + i / 2, 1.5, note, 50 if i else 62)
        for note in (mid, high):
            strings.add(bar * 4, 4.1, note, 42)
    zither.melody(4, "D5:1 A4:1 F#4:2", 66)
    zither.melody(8, """A4:1 B4:.5 A4:.5 F#4:2 | F#4:1 A4:.5 B4:.5 D5:2 | D5:1 E5:.5 D5:.5 B4:2 | A4:3 E4:1
        | F#4:1 A4:1 B4:1 D5:1 | F#5:1.5 E5:.5 D5:2 | E5:1 D5:.5 B4:.5 B4:2 | A4:4""", 88)
    flute.melody(40, "B4:2 D5:2 | E5:3 D5:1 | F#5:2 E5:1 C#5:1 | D5:4 | B4:1 D5:1 E5:1 F#5:1 | E5:2 D5:1 B4:1 | A4:2 B4:1 C#5:1 | E5:4", 76)
    # Đàn đáp lại sáo ở những chỗ sáo ngân dài.
    for beat in (54, 70):
        zither.melody(beat, "F#5:.5 E5:.5 D5:.5 B4:.5" if beat == 54 else "A4:.5 B4:.5 D5:.5 E5:.5", 68)
    zither.melody(72, "D5:2 A4:2 | F#4:1 A4:1 D5:2", 74)
    write("tram-nam", 82, [zither, harp, flute, strings], 80)


def dem_tiec():
    piano, left, strings = Part(0, 104, 68), Part(0, 78, 56), Part(48, 46)
    chords = "Eb Ab Eb Cm Ab Bb Eb Gm Ab Bb Cm Gm Ab Eb Fm Bb Eb Eb Ab Bb Eb Eb".split()
    for bar, chord in enumerate(chords):
        low, mid, high = tones(chord)
        for i, note in enumerate([low, mid, high, mid + 12, high, mid]):
            left.add(bar * 3 + i / 2, 1.6 if i else 2.8, note, 46 if i else 58)
        if bar >= 6:
            for note in (mid, high):
                strings.add(bar * 3, 3.1, note, 44)
    piano.melody(6, """G4:2 Bb4:1 | Eb5:2 D5:1 | C5:2 Bb4:1 | F4:3 | G4:1 Bb4:1 Eb5:1 | F5:2 D5:1 | Eb5:1 C5:2 | D5:3
        | Eb5:2 G5:1 | F5:2 D5:1 | C5:1 Eb5:1 Ab5:1 | G5:3 | Ab5:1 G5:1 F5:1 | D5:2 F5:1 | Eb5:3 | -:3
        | C5:2 Eb5:1 | D5:3 | Bb4:1 G4:2 | Eb4:3""", 72)
    write("dem-tiec", 68, [piano, left, strings], 66)


def nang_som():
    guitar, bells, flute, strings = Part(24, 100, 56), Part(8, 92, 80), Part(73, 56, 70), Part(48, 34)
    chords = "G C G D Em C G D C D Em C G D C D G G".split()
    for bar, chord in enumerate(chords):
        low, mid, high = tones(chord)
        for i, note in enumerate([low, mid, low + 12, high, mid + 12, high, low + 12, mid]):
            guitar.add(bar * 4 + i / 2, 1.2, note, 78 if i in (0, 4) else 62)
        if bar >= 10:
            for note in (mid, high):
                strings.add(bar * 4, 4.1, note, 42)
    first = "B4:1 D5:1 G5:2 | F#5:1.5 E5:.5 D5:2 | E5:1 G5:1 B5:2 | A5:1 G5:1 E5:2 | D5:1 G5:1 B5:1.5 A5:.5 | A5:3 F#5:1 | G5:1 E5:1 C5:2 | D5:4"
    bells.melody(8, first, 74)
    flute.melody(40, "G5:1.5 F#5:.5 E5:2 | E5:1 G5:1 C6:2 | B5:1.5 A5:.5 G5:2 | F#5:1 A5:1 D5:2 | E5:1 G5:1 A5:1 G5:1 | F#5:2 A5:2 | G5:4", 72)
    bells.melody(68, "D5:1 B4:1 G4:2", 62)
    write("nang-som", 88, [guitar, bells, flute, strings], 72)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    tram_nam()
    dem_tiec()
    nang_som()
