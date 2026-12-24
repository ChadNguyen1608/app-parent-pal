#!/usr/bin/env python3
"""Sinh danh mục Target và Component cho kho từ các Registry taxonomy (.md).

Cách dùng (chạy từ bất kỳ đâu):
    python3 taxonomy-to-json.py            # chỉ kiểm: Registry nhất quán, JSON khớp Registry (kb-audit.py gọi chế độ này)
    python3 taxonomy-to-json.py --write    # ghi knowledge.target.v1.json, knowledge.component.v1.json

Nguyên tắc:
- Registry .md là nguồn chuẩn. Hai file JSON là bản sinh: không sửa tay, không có bản Excel.
- Script không tự sửa hay đoán. Registry lệch nhau thì báo lỗi và không ghi:
  * tên và loại Target phải khớp Age Applicability Register; đủ số Target mà Master ghi;
  * mỗi Component có đúng số Target mà Component Registry ghi, và cùng một yếu tố với các Target của nó;
  * mọi yếu tố phải có trong Factor Registry và trong knowledge.yeu_to.v5.json (đúng tên).
Cần: Python 3.9+, không cần thư viện ngoài.
"""
import json, os, re, sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
# Chỗ duy nhất ghi đường dẫn Registry: chuyển thư mục hay lên phiên bản mới thì sửa ở đây.
REGISTRY = os.path.join(HERE, '..', '..', 'change-proposal')
MASTER = '04_Master_Development_Target_Registry.v1_2.md'
COMPONENT = '03_Component_Registry.v1_0_3.md'
FACTOR = '02_Factor_Registry.v1_0_6.md'
AGE = '05_Age_Applicability_Register.v0_3.md'

LOAI = ['Skill', 'Knowledge', 'Awareness', 'Capacity', 'Value / Disposition', 'Habit / Behavior']
YT = r'(?:THAN|TAM|DUC|TQ|TD|GT|DS)-\d\d'
ERR = []


def read(name):
    with open(os.path.join(REGISTRY, name), encoding='utf-8') as f:
        return f.read()


def doc_target():
    """Đọc phần danh mục (Batch 1–5) của Master. Batch 1 trong file bị dồn dòng, nên gộp mỗi mục yếu tố thành một dòng rồi tách theo mã."""
    s = read(MASTER)
    a, b = s.find('\n## Batch 1 --'), s.find('\n## Target boundary definitions')
    if a < 0 or b < a:
        ERR.append(f'{MASTER}: không thấy phần danh mục (từ "## Batch 1 --" tới "## Target boundary definitions")')
        return []
    out = []
    parts = re.split(rf'^### ({YT}) -- .*$', s[a:b], flags=re.M)
    for yt, body in zip(parts[1::2], parts[2::2]):
        body = re.split(r'^## ', body, flags=re.M)[0]
        body = re.sub(r'\*\*TD-08 scope clarification.*', '', body, flags=re.S)  # đoạn giải thích cuối Batch 5, có nhắc lại mã
        one = re.sub(r'\s+', ' ', body)
        cmp_ = None
        pat = re.compile(rf'\*\*(CMP-\d{{4}}) --|`?(DT-\d\d-\d{{3}})`? (.+?) --- \**({"|".join(LOAI)})\b\**(?: \((CMP-\d{{4}})\))?')
        for m in pat.finditer(one):
            if m[1]:
                cmp_ = m[1]
            else:
                out.append({'ma': m[2], 'ten': m[3].strip(), 'loai': m[4], 'yeu_to': yt, 'component': m[5] or cmp_})
    return out


def doc_component():
    out, dem = [], {}
    for blk in re.split(r'^### (?=CMP-)', read(COMPONENT).split('## 2A.')[0], flags=re.M)[1:]:
        h = re.match(r'(CMP-\d{4}) — (.+)', blk)
        yt = re.search(rf'\*\*Primary Factor mapping:\*\* ({YT})', blk)
        n = re.search(r'\*\*Development Target count[^*]*\*\* (\d+)', blk)
        if not (h and yt and n):
            ERR.append(f'{COMPONENT}: không đọc được mục "{blk.splitlines()[0]}"')
            continue
        out.append({'ma': h[1], 'ten': h[2].strip(), 'yeu_to': yt[1]})
        dem[h[1]] = int(n[1])
    return out, dem


def doc_tuoi():
    """Mã → (tên, loại) trong Age Register: dùng để đối chiếu, không lấy mức tuổi (chưa duyệt)."""
    return {m[1]: (m[2].strip(), m[3].strip()) for m in re.finditer(r'^\| (DT-\d\d-\d{3}) \| ([^|]+) \| ([^|]+) \|', read(AGE), re.M)}


T = doc_target()
C, DEM = doc_component()
YEU_TO = dict(re.findall(rf'^### ({YT}) — (.+?)\s*$', read(FACTOR), re.M))
TUOI = doc_tuoi()

# ---------------------------------------------------------------- đối chiếu các Registry
for ten, ds in (('Target', T), ('Component', C)):
    trung = [k for k, n in Counter(x['ma'] for x in ds).items() if n > 1]
    if trung:
        ERR.append(f'{ten}: mã trùng {trung}')
tong = re.search(r'\*\*Status:\*\* (\d+) Approved Development Target', read(MASTER))
if not tong or int(tong[1]) != len(T):
    ERR.append(f'{MASTER}: ghi {tong[1] if tong else "?"} Target, đọc được {len(T)}')
MA = {t['ma']: t for t in T}
for k in sorted(set(MA) ^ set(TUOI)):
    ERR.append(f'{k}: chỉ có ở {MASTER if k in MA else AGE}')
for k in sorted(set(MA) & set(TUOI)):
    if (MA[k]['ten'], MA[k]['loai']) != TUOI[k]:
        ERR.append(f'{k}: Master ghi "{MA[k]["ten"]}" ({MA[k]["loai"]}), Age Register ghi "{TUOI[k][0]}" ({TUOI[k][1]})')
CM = {c['ma']: c for c in C}
co = Counter(t['component'] for t in T if t['component'])
for k in sorted(set(co) | set(CM)):
    if k not in CM:
        ERR.append(f'{k}: Master dùng nhưng không có trong {COMPONENT}')
    elif co[k] != DEM[k]:
        ERR.append(f'{k}: {COMPONENT} ghi {DEM[k]} Target, Master có {co[k]}')
for t in T:
    if t['component'] in CM and CM[t['component']]['yeu_to'] != t['yeu_to']:
        ERR.append(f'{t["ma"]}: yếu tố {t["yeu_to"]} khác yếu tố {CM[t["component"]]["yeu_to"]} của {t["component"]}')
for x in T + C:
    if x['yeu_to'] not in YEU_TO:
        ERR.append(f'{x["ma"]}: yếu tố {x["yeu_to"]} không có trong {FACTOR}')
with open(os.path.join(HERE, 'knowledge.yeu_to.v5.json'), encoding='utf-8') as f:
    kho = {e['code']: e['name'] for e in json.load(f)}
for k in sorted(set(kho) | set(YEU_TO)):
    if kho.get(k) != YEU_TO.get(k):
        ERR.append(f'yếu tố {k}: kho ghi "{kho.get(k)}", {FACTOR} ghi "{YEU_TO.get(k)}"')

if ERR:
    print(f'== LỖI taxonomy: {len(ERR)} (không ghi file nào)')
    for e in ERR:
        print('  ', e)
    sys.exit(1)

# ---------------------------------------------------------------- so với JSON, ghi nếu có --write
lech = []
for ten, ds in (('knowledge.target.v1.json', T), ('knowledge.component.v1.json', C)):
    p = os.path.join(HERE, ten)
    moi = json.dumps(sorted(ds, key=lambda x: x['ma']), ensure_ascii=False, indent=1) + '\n'
    cu = open(p, encoding='utf-8').read() if os.path.exists(p) else None
    if cu != moi:
        lech.append(ten)
        if '--write' in sys.argv:
            with open(p, 'w', encoding='utf-8') as f:
                f.write(moi)
print(f'== Taxonomy: {len(T)} Target ({sum(1 for t in T if t["component"])} có Component), {len(C)} Component, {len(YEU_TO)} yếu tố.')
if lech and '--write' in sys.argv:
    print('== Đã ghi:', ', '.join(lech))
elif lech:
    print(f'== LỖI: {", ".join(lech)} khác Registry (bản sinh, không sửa tay). Chạy lại với --write.')
    sys.exit(1)
else:
    print('== Danh mục JSON khớp Registry.')
