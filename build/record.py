"""Measures how long a voice takes for many texts. python build/record.py voice.onnx texts.json out.json"""
import json, sys; from concurrent.futures import ProcessPoolExecutor
V = None
def job(a):
    global V
    import onnxruntime as ort; from piper import PiperVoice
    if V is None: V = PiperVoice.load(a[0]); o = ort.SessionOptions(); o.intra_op_num_threads = 1; o.inter_op_num_threads = 1; V.session = ort.InferenceSession(a[0], sess_options=o, providers=["CPUExecutionProvider"])
    return [sum(len(c.audio_float_array) for c in V.synthesize(t)) / V.config.sample_rate for t in a[1]]
if __name__ == "__main__":
    T = json.load(open(sys.argv[2], encoding="utf8"))
    with ProcessPoolExecutor(3) as ex: y = [x for b in ex.map(job, [(sys.argv[1], T[i:i + 10]) for i in range(0, len(T), 10)]) for x in b]
    json.dump(list(zip(T, y)), open(sys.argv[3], "w", encoding="utf8"), ensure_ascii=False); print(len(T), "texts,", round(sum(y)), "seconds of speech")
