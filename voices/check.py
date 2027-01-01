"""For every clip: the accent a classifier hears, the words another model hears, and how much the pitch moves."""
import glob, json, os
import librosa, numpy as np, torch
from faster_whisper import WhisperModel
from speechbrain.inference.classifiers import EncoderClassifier

accent = EncoderClassifier.from_hparams("Jzuluaga/accent-id-commonaccent_ecapa", savedir="/tmp/accent")
ears = WhisperModel("small.en", device="cpu", compute_type="int8")
for f in sorted(glob.glob("out/**/*.wav", recursive=True) + glob.glob("out/**/*.mp3", recursive=True)):
    y = librosa.load(f, sr=16000)[0]
    votes = []
    # Three-second windows, so that one odd moment does not decide it.
    for s in range(0, max(1, len(y) - 32000), 32000):
        p = accent.classify_batch(torch.tensor(y[s : s + 64000])[None])[0][0].exp()
        votes.append((p / p.sum()).numpy())
    p = np.mean(votes, 0)
    top = [(accent.hparams.label_encoder.ind2lab[int(i)], round(float(p[i]), 2)) for i in np.argsort(-p)[:4]]
    f0, voiced, _ = librosa.pyin(y, fmin=60, fmax=400, sr=16000)
    f0 = f0[~np.isnan(f0)]
    said = " ".join(s.text.strip() for s in ears.transcribe(y)[0])
    print("RESULT " + json.dumps({"clip": os.path.basename(f), "accent": top, "pitch": round(float(np.median(f0))), "swing": round(float(12 * np.subtract(*np.percentile(np.log2(f0), [90, 10]))), 1), "seconds": round(len(y) / 16000, 1), "words": "" if ".ref." in f else said}), flush=True)
