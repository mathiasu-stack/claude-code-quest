"""Finishing a recorded line, for both voice engines: silence at the ends, one loudness, no peaks. numpy only."""
import numpy as np

SAMPLE_RATE = 24000
LOUDNESS = -18.0       # LUFS, every line
PEAK = -2.3            # dBTP before the MP3, which adds a few tenths: under -1.5 in the file
LEAD_IN, TAIL = 0.06, 0.15   # silence kept before the first and after the last word


def _frames(pcm, hop=240):
    n = max(1, len(pcm) // hop)
    x = pcm[:n * hop].reshape(n, -1) if len(pcm) >= hop else pcm.reshape(1, -1)
    return 20 * np.log10(np.sqrt(np.mean(x * x, axis=1)) + 1e-9)


def _trim(pcm, lead, tail):
    """Cut silence at both ends, keep `lead` / `tail` seconds (added if there is less)."""
    lv = _frames(pcm)
    loud = np.where(lv > lv.max() - 42)[0]
    a, b = loud[0] * 240 - int(lead * SAMPLE_RATE), (loud[-1] + 1) * 240 + int(tail * SAMPLE_RATE)
    out = np.concatenate([np.zeros(max(0, -a), pcm.dtype), pcm[max(0, a):b], np.zeros(max(0, b - len(pcm)), pcm.dtype)])
    n = 120
    out[:n] *= np.linspace(0, 1, n)
    out[-n:] *= np.linspace(1, 0, n)
    return out


def _k_weight(n):
    """ITU-R BS.1770 weighting as a spectrum for a signal of n samples."""
    f = np.fft.rfftfreq(n, 1 / SAMPLE_RATE)
    w = 2j * np.pi * f

    def bilinear(f0, q, vh, vb, vl):            # the analogue prototype, no warping needed below 12 kHz
        s = w / (2 * np.pi * f0)
        return (vh * s * s + vb / q * s + vl) / (s * s + s / q + 1)
    shelf = 10 ** (3.999843853973347 / 20)
    return np.abs(bilinear(1681.974450955533, 0.7071752369554196, shelf, shelf ** 0.4996667741545416, 1.0)
                  * bilinear(38.13547087602444, 0.5003270373238773, 1.0, 0.0, 0.0))


def loudness(pcm):
    """Integrated loudness in LUFS, gated like ITU-R BS.1770."""
    x = np.concatenate([pcm, np.zeros(max(0, 9600 - len(pcm)))]).astype(np.float64)
    y = np.fft.irfft(np.fft.rfft(x) * _k_weight(len(x)), len(x))
    power = np.array([np.mean(y[i:i + 9600] ** 2) for i in range(0, len(y) - 9600 + 1, 2400)])
    lufs = -0.691 + 10 * np.log10(power + 1e-12)
    keep = power[lufs > -70]
    if not len(keep):
        return -70.0
    gate = -0.691 + 10 * np.log10(keep.mean()) - 10
    return float(-0.691 + 10 * np.log10(power[lufs > gate].mean()))


def true_peak(pcm):
    return float(20 * np.log10(_peaks(pcm).max() + 1e-9))


def _peaks(pcm):
    """|signal| at 4x the rate (true peak), the maximum per original sample."""
    n = len(pcm)
    up = np.fft.irfft(np.fft.rfft(pcm), 4 * n) * 4
    return np.abs(up).reshape(n, 4).max(axis=1)


def level(pcm, peak=PEAK):
    """Same loudness for every line; the few peaks above `peak` are turned down smoothly."""
    pcm = pcm.astype(np.float64)
    pcm = pcm - pcm.mean()
    limit = 10 ** (peak / 20)
    for _ in range(4):
        pcm = pcm * 10 ** ((LOUDNESS - loudness(pcm)) / 20)
        need = np.minimum(1.0, limit / np.maximum(_peaks(pcm), 1e-9))
        if need.min() >= 1.0:
            break
        hold = 120                                        # 5 ms either side, then smoothed
        pad = np.pad(need, hold, constant_values=1.0)
        low = np.lib.stride_tricks.sliding_window_view(pad, 2 * hold + 1).min(axis=1)
        win = np.hanning(2 * hold + 1)
        soft = np.convolve(np.pad(low, hold, mode='edge'), win / win.sum(), mode='valid')
        pcm = pcm * np.minimum(soft, 1.0)
    top = _peaks(pcm).max()
    return pcm * min(1.0, limit / top)
