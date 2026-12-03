"""List read-only AJAX GET URLs a captured portal calls per class (student/subject lists), to record their replies.
Usage: python ajax_list.py <captured_dir> > urls.json
Only endpoints whose URL ends in a class parameter (class_id=, class=) are listed, once per class id found in the pages.
Anything that could change data is skipped."""
import os, re, sys, json, glob, urllib.parse

CAP = sys.argv[1]
menu = json.load(open(os.path.join(CAP, '_menu.html'), encoding='utf-8'))
shp = os.path.join(CAP, '_shell.html')
SHELL = open(shp).read().strip() if os.path.exists(shp) else '/school/dashboard.php'
UNSAFE = re.compile(r'send|star|save|update|delete|mark|add|create|remove|approve|reject|assign|publish|generate', re.I)
classes = set(); urls = set()
for k, src in menu.items():
    f = os.path.join(CAP, k + '.html')
    if not os.path.exists(f): continue
    t = open(f, encoding='utf-8').read()
    for sel in re.findall(r'<select[^>]*name=["\'](?:class_id|class|adv_class_id)["\'][^>]*>(.*?)</select>', t, re.S):
        classes |= {v for v in re.findall(r'value=["\'](\d+)["\']', sel)}
for k, src in menu.items():
    f = os.path.join(CAP, k + '.html')
    if not os.path.exists(f): continue
    t = open(f, encoding='utf-8').read(); page = urllib.parse.urljoin('https://aitutorpk.com' + SHELL, src)
    for tpl in set(re.findall(r"(?:fetch|\$\.(?:get|getJSON|ajax))\(\s*[`'\"]([^`'\"]{2,120}?(?:class_id|class)=)[`'\"]", t)):
        if UNSAFE.search(tpl): continue
        for c in classes: urls.add(urllib.parse.urljoin(page, tpl + c))
print(json.dumps(sorted(urls)))
