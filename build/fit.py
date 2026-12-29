"""Finds how many seconds each count is worth. python build/fit.py seconds.json lang -> weights; with a third argument (a voice's own seconds.json) -> that voice's pace and gap"""
import json, subprocess, sys, pathlib, numpy as np; from scipy.optimize import nnls
ROOT = pathlib.Path(__file__).parents[1]
def counts(lang, texts): return np.array(json.loads(subprocess.run(["node", str(ROOT / "eval/counts.mjs")], input=json.dumps(dict(lang=lang, texts=texts)), capture_output=True, text=True, encoding="utf8", check=True).stdout), float)
def fit(X, y, a=.02): return nnls(np.vstack([X / y[:, None], np.eye(X.shape[1]) * a]), np.r_[np.ones(len(y)), np.zeros(X.shape[1])])[0]
if __name__ == "__main__":
    D = json.load(open(sys.argv[1], encoding="utf8")); X, y = counts(sys.argv[2], [d[0] for d in D]), np.array([d[1] for d in D]); w = fit(X, y); print([round(float(x), 4) for x in w])
    for f in sys.argv[3:]:
        D = json.load(open(f, encoding="utf8")); X, y = counts(sys.argv[2], [d[0] for d in D]), np.array([d[1] for d in D]); M = np.c_[X[:, :-1] @ w[:-1], X[:, -1]]; pace, gap = np.linalg.lstsq(M / y[:, None], np.ones(len(y)), rcond=None)[0]; print(pathlib.Path(f).stem, "pace %.3f gap %.3f" % (pace, gap), "median error %.1f%%" % (100 * np.median(abs(M @ [pace, gap] / y - 1))))
