#!/usr/bin/env python3
"""Sinh dữ liệu Bảng 1 (trụ cột, yếu tố, Component, Target) cho kho từ các Registry .md ở human-review-table/bang-01-con-nguoi.taxonomy/.

Cách dùng (chạy từ bất kỳ đâu):
    python3 taxonomy-to-json.py            # chỉ kiểm: Registry nhất quán, JSON khớp Registry (kb-audit.py gọi chế độ này)
    python3 taxonomy-to-json.py --write    # ghi knowledge.tru_cot.v1, yeu_to.v5, component.v1, target.v1
Ghi xong thì chạy tiếp taxonomy-to-doc.py --write để sinh lại Excel và spec Bảng 1.

Nguyên tắc:
- Registry .md là nguồn chuẩn. Bốn file JSON là bản sinh: không sửa tay.
- Script không tự sửa hay đoán. Registry lệch nhau thì báo lỗi và không ghi:
  * tên và loại Target phải khớp Age Applicability Register; đủ số Target mà Master ghi;
  * mỗi Component có đúng số Target mà Component Registry ghi, và cùng một yếu tố với các Target của nó;
  * danh sách, tên, trụ cột của 41 yếu tố ở Pillar Registry và Factor Registry phải trùng nhau; đủ các mục nội dung.
- `chua_duyet`: các trường chủ sản phẩm chưa duyệt, theo dòng "Nội dung chi tiết" và "Definition Status" của từng mục.
- Ghi chú nguồn `[…]` cuối mỗi ý chỉ nằm ở Registry, không đưa sang JSON (trừ mã NG- của bảng cảnh báo).
Cần: Python 3.9+, không cần thư viện ngoài.
"""
import json, os, re, sys
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
# Chỗ duy nhất ghi đường dẫn Registry: chuyển thư mục hay đổi tên file thì sửa ở đây.
REGISTRY = os.path.join(HERE, '..', 'human-review-table', 'bang-01-con-nguoi.taxonomy')
MASTER = '04_Master_Development_Target_Registry.md'
COMPONENT = '03_Component_Registry.md'
FACTOR = '02_Factor_Registry.md'
PILLAR = '01_Pillar_Registry.md'
AGE = '05_Age_Applicability_Register.md'

LOAI = ['Skill', 'Knowledge', 'Awareness', 'Capacity', 'Value / Disposition', 'Habit / Behavior']
YT = r'(?:THAN|TAM|DUC|TQ|TD|GT|DS)-\d\d'
NHAN = {'⚑': 'an_toan', '🌐': 'so_ai', '🔧': 'nang_luc_cong_cu'}
ERR = []


def read(name):
    with open(os.path.join(REGISTRY, name), encoding='utf-8') as f:
        return f.read()


def doc_target():
    """Đọc phần danh mục (mọi Batch) của Master. Batch 1 trong file bị dồn dòng, nên gộp mỗi mục yếu tố thành một dòng rồi tách theo mã."""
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

# ---------------------------------------------------------------- Bảng 1: trụ cột, yếu tố (nội dung đầy đủ)
NGUON = re.compile(r'\s*`\[([^`]*)\]`')
MUC = {'🟡': 'hong_ky_nang', '🟠': 'hoi_chuyen_gia', '🔴': 'ho_tro_ngay'}


def truong(blk, ten):
    """Một dòng `- **Tên:** giá trị`; trả về chuỗi rỗng nếu không có."""
    m = re.search(rf'^- \*\*{re.escape(ten)}[^*]*\*\* ?(.*)$', blk, re.M)
    return m[1].strip() if m else ''


def danh_sach(blk, ten):
    """Các ý con dưới `- **Tên:**` → [(câu, nguồn)]."""
    m = re.search(rf'^- \*\*{re.escape(ten)}:\*\*[^\n]*\n((?:  - .*\n?)*)', blk, re.M)
    if not m:
        return None
    return [(NGUON.sub('', d[4:]).strip(), ' · '.join(NGUON.findall(d))) for d in m[1].splitlines()]


def muc_theo_ma(ten_file, ma):
    """Cắt file thành từng mục `### MÃ — Tên`."""
    s, out = read(ten_file), {}
    for m in re.finditer(rf'^### ({ma}) — (.+?)\s*$\n(.*?)(?=^#{{2,3}} |\Z)', s, re.M | re.S):
        if m[1] in out:
            ERR.append(f'{ten_file}: mục {m[1]} lặp lại')
        out[m[1]] = (m[2], m[3])
    return out


def cau(blk, ten, o):
    ds = danh_sach(blk, ten)
    if ds is None:
        ERR.append(f'{o}: thiếu mục "{ten}"')
        return []
    return [t for t, _ in ds]


def chua_duyet(blk, cac_truong, o):
    v = truong(blk, 'Nội dung chi tiết')
    if v not in ('đã duyệt', 'chưa duyệt'):
        ERR.append(f'{o}: "Nội dung chi tiết" phải là "đã duyệt" hoặc "chưa duyệt", đang là "{v}"')
    return [] if v == 'đã duyệt' else cac_truong


TRU_COT, YT_FULL = [], []
for ma, (ten, blk) in muc_theo_ma(PILLAR, r'(?:NM|TT)-\d\d').items():
    cb = [{'muc': MUC[m[1]], 'bieu_hien': m[2].strip(), 'nguon': re.findall(r'NG-\d+', m[3]), 'can_nguon': 'cần nguồn' in m[3] or (m[1] != '🟡' and 'NG-' not in m[3])}  # mức cam, đỏ bắt buộc có mã nguồn
          for m in re.finditer(r'^\| ([🟡🟠🔴]) \| (.*?) \| (.*?) \|$', blk, re.M)]
    r = {'code': ma, 'name': ten, 'tang': truong(blk, 'Tầng'), 'dinh_nghia': NGUON.sub('', truong(blk, 'Định nghĩa'))}
    for k, h in (('gom', 'Bao gồm'), ('khong_gom', 'Không bao gồm'), ('muc_tieu', 'Mục tiêu đầu ra'), ('thach_thuc_so_ai', 'Thách thức số & AI'),
                 ('cach_hoa_giai', 'Cách hóa giải'), ('dau_hieu', 'Dấu hiệu quan sát nhanh')):
        r[k] = cau(blk, h, ma)
    r['canh_bao'] = cb
    r['chua_duyet'] = chua_duyet(blk, ['dinh_nghia', 'gom', 'khong_gom', 'muc_tieu', 'thach_thuc_so_ai', 'cach_hoa_giai', 'dau_hieu', 'canh_bao'], ma)
    if not r['dinh_nghia'] or r['tang'] not in ('Nền móng', 'Thực thi') or not cb:
        ERR.append(f'{PILLAR}: {ma} thiếu định nghĩa, tầng hoặc bảng cảnh báo')
    TRU_COT.append(r)
TEN_TC = {r['code']: r['name'] for r in TRU_COT}
THANH_VIEN = {m[1]: (tc, m[2].strip()) for tc, (_, blk) in muc_theo_ma(PILLAR, r'(?:NM|TT)-\d\d').items() for m in re.finditer(rf'^\| ({YT}) \| (.+?) \|$', blk, re.M)}
for ma, (ten, blk) in muc_theo_ma(FACTOR, YT).items():
    tc = truong(blk, 'Pillar')
    if tc != f'{tc[:5]} — {TEN_TC.get(tc[:5])}' or THANH_VIEN.get(ma) != (tc[:5], ten):
        ERR.append(f'{ma}: tên hoặc trụ cột ở {FACTOR} ("{ten}", "{tc}") khác {PILLAR} {THANH_VIEN.get(ma)}')
    r = {'code': ma, 'name': ten, 'core': tc.replace(' — ', ' ', 1), 'ten_en': truong(blk, 'English label')}
    if truong(blk, 'Tên cũ'):
        r['ten_cu'] = truong(blk, 'Tên cũ')
    r['dinh_nghia'] = truong(blk, 'Definition')
    r['gom'], r['khong_gom'], r['canh_bao'] = (cau(blk, h, ma) for h in ('Bao gồm', 'Không bao gồm', 'Dấu hiệu cảnh báo'))
    r['nhan'] = [NHAN[x] for x in truong(blk, 'Nhãn').split()]
    r['chua_duyet'] = ([] if truong(blk, 'Definition Status').startswith('Approved') else ['dinh_nghia']) + chua_duyet(blk, ['gom', 'khong_gom', 'canh_bao', 'nhan'], ma)
    r['ai_suy_ra'] = [k for k, h in (('gom', 'Bao gồm'), ('khong_gom', 'Không bao gồm'), ('canh_bao', 'Dấu hiệu cảnh báo')) if any('chờ duyệt' in n for _, n in danh_sach(blk, h) or [])]
    if not r['dinh_nghia'] or not r['gom']:
        ERR.append(f'{ma}: thiếu định nghĩa hoặc Bao gồm')
    YT_FULL.append(r)
if len(TRU_COT) != 7 or {r['code'] for r in YT_FULL} != set(YEU_TO) or set(THANH_VIEN) != set(YEU_TO):
    ERR.append(f'Bảng 1: đọc được {len(TRU_COT)} trụ cột, {len(YT_FULL)} yếu tố; danh sách yếu tố ở {PILLAR} và {FACTOR} phải trùng nhau')
for r in YT_FULL + TRU_COT:
    for t in r['khong_gom'] + r['gom']:
        for m in re.findall(rf'\b{YT}\b', t):
            if m not in YEU_TO:
                ERR.append(f'{r["code"]}: trỏ tới yếu tố không tồn tại {m}')

if ERR:
    print(f'== LỖI taxonomy: {len(ERR)} (không ghi file nào)')
    for e in ERR:
        print('  ', e)
    sys.exit(1)

# ---------------------------------------------------------------- so với JSON, ghi nếu có --write
lech = []
for ten, ds in (('knowledge.target.v1.json', sorted(T, key=lambda x: x['ma'])), ('knowledge.component.v1.json', sorted(C, key=lambda x: x['ma'])),
                ('knowledge.tru_cot.v1.json', TRU_COT), ('knowledge.yeu_to.v5.json', YT_FULL)):
    p = os.path.join(HERE, ten)
    moi = json.dumps(ds, ensure_ascii=False, indent=1) + '\n'
    cu = open(p, encoding='utf-8').read() if os.path.exists(p) else None
    if cu != moi:
        lech.append(ten)
        if '--write' in sys.argv:
            with open(p, 'w', encoding='utf-8') as f:
                f.write(moi)
print(f'== Taxonomy: {len(T)} Target ({sum(1 for t in T if t["component"])} có Component), {len(C)} Component, {len(TRU_COT)} trụ cột, {len(YEU_TO)} yếu tố.')
if lech and '--write' in sys.argv:
    print('== Đã ghi:', ', '.join(lech))
elif lech:
    print(f'== LỖI: {", ".join(lech)} khác Registry (bản sinh, không sửa tay). Chạy lại với --write.')
    sys.exit(1)
else:
    print('== Danh mục JSON khớp Registry.')
