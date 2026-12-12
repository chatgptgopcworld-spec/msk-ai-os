"""Check translation files against i18n/source.txt: valid ids, same HTML tags, no &amp; in plain-text units."""
import collections, pathlib, re, sys
I = pathlib.Path(__file__).parent / "i18n"
src = {int(l.split("\t")[0]): l.split("\t", 1)[1] for l in (I / "source.txt").read_text(encoding="utf-8").splitlines()}
tags = lambda s: collections.Counter(re.findall(r"<[^>]+>", s))
bad = 0
for d in sorted(p for p in I.iterdir() if p.is_dir()):
    seen = {}
    for f in sorted(d.glob("*.txt")):
        for n, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            if not line.strip():
                continue
            if "\t" not in line:
                print(d.name, f.name, n, "no tab"); bad += 1; continue
            i, t = line.split("\t", 1)
            i = int(i)
            if i not in src:
                print(d.name, f.name, n, "unknown id", i); bad += 1; continue
            if i in seen:
                print(d.name, "duplicate id", i); bad += 1
            seen[i] = t
            s = src[i]
            if tags(s) != tags(t):
                print(d.name, i, "TAGS", dict(tags(s) - tags(t)), "|", dict(tags(t) - tags(s))); bad += 1
            if "&amp;" in t and "&amp;" not in s and "<" not in s:
                print(d.name, i, "&amp; in plain unit"); bad += 1
    print(f"{d.name}: {len(seen)} strings")
print("problems:", bad)
