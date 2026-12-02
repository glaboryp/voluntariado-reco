import math, struct, wave

RATE = 48000
DURATION = 16.0
BPM = 90
BEAT = 60 / BPM
samples = [0.0] * int(RATE * DURATION)

# Gentle four chord loop: C, G, Am, F. Each chord spans one bar.
chords = [([261.63, 329.63, 392.00], 130.81), ([196.00, 246.94, 392.00], 98.00), ([220.00, 261.63, 329.63], 110.00), ([174.61, 220.00, 349.23], 87.31)]
for i in range(len(samples)):
    t = i / RATE
    bar = int(t / (4 * BEAT)) % len(chords)
    beat = int(t / BEAT)
    chord, bass = chords[bar]
    phase = t % (4 * BEAT)
    # Soft sustained chord pad.
    pad = sum(math.sin(2 * math.pi * f * t) for f in chord) / 3
    pad *= 0.045 * min(1, phase / 0.25) * min(1, (4 * BEAT - phase) / 0.35)
    # Rounded bass note on each beat.
    bt = t % BEAT
    bass_env = math.exp(-bt * 5)
    low = math.sin(2 * math.pi * bass * t) * 0.11 * bass_env
    # Bright pluck on beats 2 and 4, arpeggiating chord tones.
    pluck = 0.0
    if beat % 4 in (1, 3):
        tone = chord[(beat // 2) % 3] * 2
        env = math.exp(-bt * 8)
        pluck = (math.sin(2 * math.pi * tone * t) + .35 * math.sin(4 * math.pi * tone * t)) * 0.06 * env
    fade = min(1, t / .5, (DURATION - t) / 1.0)
    samples[i] = max(-1, min(1, (pad + low + pluck) * fade))

with wave.open('video/music.wav', 'wb') as out:
    out.setnchannels(1); out.setsampwidth(2); out.setframerate(RATE)
    out.writeframes(b''.join(struct.pack('<h', int(s * 32767)) for s in samples))
