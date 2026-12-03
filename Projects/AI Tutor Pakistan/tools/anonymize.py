"""Replace the real school's personal data in captured portal pages with fake demo data.
Usage: python anonymize.py <captured_dir> <out_dir>
Names, phones, emails, CNICs, the school name/code/address and uploaded photos are replaced.
The same real value always maps to the same fake value, across every page and role."""
import re, os, sys, glob, json, hashlib, random

SRC, OUT = sys.argv[1], sys.argv[2]
MAPF = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'anon-map.json')  # stays local, never deployed
M = json.load(open(MAPF, encoding='utf-8')) if os.path.exists(MAPF) else {}

FIRST_M = 'Ahmed Ali Bilal Hamza Usman Hassan Hussain Zain Saad Talha Fahad Umer Arslan Danish Faizan Haris Junaid Kashif Moiz Nabeel Owais Rehan Shayan Taimoor Waleed Yasir Zubair Abdullah Ibrahim Muneeb Ayaan Rayyan Shahzaib Huzaifa Areeb'.split()
FIRST_F = 'Ayesha Fatima Maryam Zainab Hira Sana Iqra Amna Khadija Mahnoor Noor Rabia Sadia Areeba Bushra Eman Hafsa Laiba Mehwish Saima Anaya Hoorain Alishba Dua Zoya Minahil Kinza Aleena Rida Javeria'.split()
LAST = 'Khan Ahmed Malik Raza Qureshi Shah Butt Chaudhry Mirza Siddiqui Abbasi Hashmi Javed Iqbal Akhtar Farooq Rana Sheikh Awan Bhatti Gill Niazi Yousaf Aslam Rafiq Naseem Tariq Anwar Saleem Kazmi'.split()
FEM = set('ayesha fatima maryam zainab hira sana iqra amna khadija mahnoor noor rabia sadia areeba bushra eman hafsa laiba mehwish saima anaya alishba dua zoya minahil kinza aleena rida javeria aiza aqsa asma nimra sidra saba sara sarah hina huma uzma nazia samina rukhsana shazia shabana nadia farah mariam fiza mehak muskan anum'.split())

def rnd(key):
    return random.Random(int(hashlib.md5(key.encode()).hexdigest(), 16))

def fake_name(real):
    if real in M: return M[real]
    r = rnd(real); words = real.split()
    fem = words[0].lower().strip('.') in FEM or any(w.lower() in ('bibi', 'begum', 'bano', 'mrs', 'mrs.', 'miss', 'ms', 'ms.') for w in words)
    first = r.choice(FIRST_F if fem else FIRST_M)
    out = first if len(words) == 1 else first + ' ' + r.choice(LAST)
    if real.isupper(): out = out.upper()
    M[real] = out; return out

def fake_digits(real, fmt):
    if real in M: return M[real]
    r = rnd(real); out = re.sub(r'\d', lambda m: str(r.randint(0, 9)), fmt)
    M[real] = out; return out

PERSON_KEYS = r'(?:name|full_name|student_name|parent_name|father_name|mother_name|guardian_name|principal_name|teacher_name|employee_name|staff_name|admin_name|member_name|driver_name|conductor_name|issued_to|paid_by|received_by|collected_by)'
SKIP = {'Class', 'Section', 'Admin', 'Teacher', 'Student', 'Parent', 'Mathematics', 'English', 'Urdu', 'Physics', 'Chemistry', 'Biology', 'Islamiat', 'Science'}

def harvest(t):
    found = set()
    for k, v in re.findall(r'"(' + PERSON_KEYS + r')"\s*:\s*"([^"\\]{2,60})"', t):
        found.add(v)
    for v in re.findall(r'&quot;' + PERSON_KEYS + r'&quot;:&quot;([^&]{2,60})&quot;', t):
        found.add(v)
    for v in re.findall(r'class="[^"]*\b(?:student-name|teacher-name|emp-name|staff-name|person-name|parent-name|user-name|member-name)\b[^"]*"[^>]*>\s*([^<]{2,60}?)\s*<', t):
        found.add(v)
    for v in re.findall(r"open\w*\(\s*\d+\s*,\s*(?:'[a-z]+'\s*,\s*)?'([^'\\]{2,60})'\s*\)", t):
        found.add(v)
    clean = set()
    for v in found:
        v = v.strip()
        if not re.match(r"^[A-Za-z][A-Za-z .'\-]{1,58}$", v): continue
        if v.split()[0] in SKIP or re.match(r'^(Class|Grade|KG|Nursery|Play)', v): continue
        clean.add(v)
    return clean

def main():
    files = sorted(glob.glob(os.path.join(SRC, '**', '*.html'), recursive=True))
    texts = {f: open(f, encoding='utf-8').read() for f in files}
    names = set()
    for t in texts.values(): names |= harvest(t)
    school = M.setdefault('__school__', 'Green Valley Public School')
    pairs = sorted(((n, fake_name(n)) for n in names), key=lambda p: -len(p[0]))
    name_re = re.compile(r'(?<![A-Za-z0-9_@])(' + '|'.join(re.escape(p[0]) for p in pairs) + r')(?![A-Za-z0-9_])') if pairs else None
    lookup = dict(pairs)
    for f, t in texts.items():
        t = t.replace('Digital Scholars Academy Islamabad', school).replace('Digital Scholars Academy', school).replace('DSA6561', 'GVS1001')
        t = re.sub(r'(?<!\d)(?:\+92|0092|0)3\d{2}[- ]?\d{7}(?!\d)', lambda m: fake_digits(m.group(0), '0300-0000000'), t)
        t = re.sub(r'(?<!\d)\d{5}-\d{7}-\d(?!\d)', lambda m: fake_digits(m.group(0), '00000-0000000-0'), t)
        t = re.sub(r'[A-Za-z0-9._%+\-]+@(?!demo\.pk)[A-Za-z0-9.\-]+\.[a-z]{2,}', lambda m: m.group(0) if m.group(0).endswith(('@2x.png', '.js', '.css')) else 'user' + fake_digits(m.group(0), '0000') + '@demo.pk', t)
        if name_re: t = name_re.sub(lambda m: lookup[m.group(1)], t)
        # photos of real people → neutral placeholder
        t = re.sub(r'(src|href)="[^"]*uploads/(?:students|teachers|staff|profile|photos|employees)[^"]*"', r'\1="../assets/avatar.svg"', t)
        out = os.path.join(OUT, os.path.relpath(f, SRC)); os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, 'w', encoding='utf-8').write(t)
    json.dump(M, open(MAPF, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(len(files), 'pages,', len(pairs), 'names replaced')

main()
