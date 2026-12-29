"""Practice texts from single FLEURS sentences: whole sentences, short beginnings of sentences, and mixtures of both. python build/make_texts.py fleurs.tsv count out.json"""
import json, random, re, sys
R = random.Random(8); S = sorted({l.split("\t")[2] for f in sys.argv[1].split(",") for l in open(f, encoding="utf8")}); R.shuffle(S)
def short(): w = R.choice(S).split(); return re.sub(r"[^\w\d]+$", "", " ".join(w[:R.randint(1, 7)])) + R.choice(".....?!")
def text(): return " ".join(short() if R.random() < .55 else R.choice(S) for _ in range(R.choice([1, 1, 2, 2, 3, 4, 5])))
json.dump([text() for _ in range(int(sys.argv[2]))], open(sys.argv[3], "w", encoding="utf8"), ensure_ascii=False)
