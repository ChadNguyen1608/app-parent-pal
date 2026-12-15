#!/usr/bin/env python3
"""Kiểm kho dữ liệu Parent-Pal (KD-09). Chạy trong CI sau excel-to-json.py.

Lỗi (thoát mã 1):
  - mã tham chiếu không tồn tại: hoạt động HD, phương pháp MH, dụng cụ CC, bài luyện BL, chủ đề CD, yếu tố Bảng 1,
    CLB, UT/UTN, biến thể, giai đoạn;
  - mã nguồn NG- dùng trong .md/.json của Database-design-document mà không có trong knowledge/ref-kho-nguon.md;
  - mã trùng trong một bảng.
Cảnh báo: mã SIT- chưa có trong knowledge.tinh_huong_tam.v5.json (bảng tình huống làm ở phần 2).
Báo cáo độ phủ: in ra mỗi lần chạy, không làm CI đỏ.

Cách chạy: python3 ai-data-gen/kb-audit.py
"""
import glob, json, os, re, sys
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ERR, WARN = [], []


def load(n):
    p = os.path.join(HERE, n)
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else None


A = load('knowledge.hoat_dong.v5.json')
LIVE = [a for a in A if a.get('trang_thai') != 'chuyen_sang_cong_cu']
E = load('knowledge.yeu_to.v5.json')
UT = load('knowledge.uu_tien_ky_nang.v1.json')
BT = load('knowledge.bien_the_hoat_dong.v1.json') or []
GD = load('knowledge.giai_doan_bien_the.v1.json') or []
TG = load('knowledge.muc_tieu_luong_3.v3.json')

REG = {
    'HD': {a['code'] for a in A},
    'MH': {m['code'] for m in load('knowledge.phuong_phap.v5.json')},
    'CC': {t['code'] for t in load('knowledge.dung_cu_ky_thuat.v5.json')},
    'BL': {b['bl'] for b in load('knowledge.bai_luyen.v5.json')},
    'CD': {c['code'] for c in load('knowledge.chu_de.v5.json')},
    'YT': {e['code'] for e in E},
    'CLB': {c['code'] for c in load('knowledge.clb.v1.json')},
    'UT': {u['ma_UT'] for u in UT['ut']} | {u.get('ma_UTN') or u.get('ma') for u in UT['utn']},
}
# Mã hoạt động đề xuất trong chuyên đề (đã giữ chỗ, chưa vào Bảng 3): hợp lệ, nhưng không được trùng hoạt động đang có.
DE_XUAT = {}
for f in glob.glob(os.path.join(HERE, 'knowledge.chuyen_de_*.json')):
    for r in load(os.path.basename(f)).get('hoat_dong_de_xuat', []):
        DE_XUAT[r[0]] = (os.path.basename(f), r[1])
for k, (f, ten) in sorted(DE_XUAT.items()):
    if k in REG['HD']:
        ERR.append(f'{f}: mã đề xuất {k} ("{ten}") trùng hoạt động đang có "{next(a["name"] for a in A if a["code"] == k)}"')
REG['HD'] |= set(DE_XUAT)
PAT = {
    'HD': r'\bHD\d\d-\d\d\b', 'MH': r'\bMH-\d\d\b', 'CC': r'\bCC-\d\d\b', 'BL': r'\bBL-\d{4}\b', 'CD': r'\bCD-[A-Z]+\b',
    'YT': r'\b(?:THAN|TAM|TQ|TD|GT|DS|DUC)-\d\d\b', 'CLB': r'\bCLB-\d\d\b', 'UT': r'\bUTN?-[A-D]?\d{2,3}\b',
}
# Mã trùng trong từng bảng
for name, key in [('knowledge.hoat_dong.v5.json', 'code'), ('knowledge.phuong_phap.v5.json', 'code'), ('knowledge.dung_cu_ky_thuat.v5.json', 'code'), ('knowledge.bai_luyen.v5.json', 'bl'),
                  ('knowledge.clb.v1.json', 'code'), ('knowledge.bien_the_hoat_dong.v1.json', 'ma'), ('knowledge.giai_doan_bien_the.v1.json', 'ma'),
                  ('knowledge.net_con_thich.v1.json', 'ma'), ('knowledge.cap_tuong_dong.v1.json', 'ma')]:
    d = load(name)
    if d:
        dup = [k for k, n in Counter(r.get(key) for r in d).items() if n > 1]
        if dup:
            ERR.append(f'{name}: mã trùng {dup}')

# Liên kết mã giữa các bảng (quét mọi chuỗi trong JSON)
for f in sorted(glob.glob(os.path.join(HERE, '*.json'))):
    s = open(f, encoding='utf-8').read()
    for p, rx in PAT.items():
        bad = sorted({m for m in re.findall(rx, s) if m not in REG[p]})
        if bad:
            ERR.append(f'{os.path.basename(f)}: mã {p} không tồn tại {bad[:10]}{"…" if len(bad) > 10 else ""}')
    sit = load('knowledge.tinh_huong_tam.v5.json')
    if sit is not None:
        miss = sorted(set(re.findall(r'\bSIT-\d\d\b', s)) - {x['code'] for x in sit})
        if miss and not f.endswith('knowledge.tinh_huong_tam.v5.json'):
            WARN.append(f'{os.path.basename(f)}: {len(miss)} mã SIT- chưa có trong knowledge.tinh_huong_tam.v5.json (bảng tình huống, phần 2)')
for b in BT:
    if b.get('ma_hd') not in REG['HD']:
        ERR.append(f'knowledge.bien_the_hoat_dong.v1.json {b["ma"]}: không có hoạt động {b.get("ma_hd")}')
    if b.get('thu_co_dieu_kien_tu') is not None and not (b.get('dieu_kien_thu') or '').strip():
        ERR.append(f'knowledge.bien_the_hoat_dong.v1.json {b["ma"]}: có tuổi thử có điều kiện mà ô điều kiện trống')
BTK, GDK = {b['ma'] for b in BT}, {g['ma'] for g in GD}
for g in GD:
    if g.get('ma_bien_the') not in BTK:
        ERR.append(f'knowledge.giai_doan_bien_the.v1.json {g["ma"]}: không có biến thể {g.get("ma_bien_the")}')
    if g.get('giai_doan_tiep') and g['giai_doan_tiep'] not in GDK:
        ERR.append(f'knowledge.giai_doan_bien_the.v1.json {g["ma"]}: không có giai đoạn tiếp {g["giai_doan_tiep"]}')
for x in load('knowledge.net_con_thich.v1.json') or []:
    if x.get('bien_the') and x['bien_the'] not in BTK:
        ERR.append(f'knowledge.net_con_thich.v1.json {x["ma"]}: không có biến thể {x["bien_the"]}')
for a in LIVE:
    if a.get('phuong_an_mua') and a['phuong_an_mua'] not in REG['HD']:
        ERR.append(f'knowledge.hoat_dong.v5.json {a["code"]}: phương án ngày mưa {a["phuong_an_mua"]} không tồn tại')

# QD-42: nét chính chỉ chứa nét nội dung (lỗi với mọi hoạt động và biến thể, từ 14/12).
NET_HINH_THUC = {'co_luat_ro', 'luyen_lap', 'tinh', 'mot_minh', 'nhom'}
for a in LIVE:
    bad = sorted(set(a.get('net_chinh') or []) & NET_HINH_THUC)
    if bad:
        ERR.append(f'knowledge.hoat_dong.v5.json {a["code"]}: nét chính có nét hình thức {bad} (QD-42)')
for b in BT:
    bad = sorted(set(b.get('net_chinh') or []) & NET_HINH_THUC)
    if bad:
        ERR.append(f'knowledge.bien_the_hoat_dong.v1.json {b["ma"]}: nét chính có nét hình thức {bad} (QD-42)')
# Mỗi hoạt động đang dùng có đúng một biến thể mặc định
for a in LIVE:
    md = [b for b in BT if b['ma_hd'] == a['code'] and b.get('mac_dinh')]
    if BT and len(md) != 1:
        ERR.append(f'knowledge.hoat_dong.v5.json {a["code"]}: cần đúng 1 biến thể mặc định, đang có {len(md)}')

# Mã nguồn NG-
src = open(os.path.join(ROOT, 'knowledge', 'ref-kho-nguon.md'), encoding='utf-8').read()
NG = set(re.findall(r'^\| (NG-\d{3}) ', src, re.M))
dup = [k for k, n in Counter(re.findall(r'^\| (NG-\d{3}) ', src, re.M)).items() if n > 1]
if dup:
    ERR.append(f'ref-kho-nguon.md: mã NG- trùng {dup}')
miss = defaultdict(set)
for f in glob.glob(os.path.join(ROOT, '**', '*'), recursive=True):
    if f.endswith(('.md', '.json')) and not f.endswith('ref-kho-nguon.md'):
        for c in set(re.findall(r'\bNG-\d{3}\b', open(f, encoding='utf-8', errors='ignore').read())) - NG:
            miss[c].add(os.path.relpath(f, ROOT))
for c in sorted(miss):
    ERR.append(f'mã nguồn {c} không có trong knowledge/ref-kho-nguon.md (dùng ở {", ".join(sorted(miss[c])[:3])})')

# ---------------------------------------------------------------- độ phủ
CAP = {'TH': (6, 10), 'THCS': (11, 14), 'THPT': (15, 17)}
nhom = {}
for u in UT['ut']:
    for y in u.get('yeu_to') or []:
        nhom.setdefault(y, u['nhom'])
goc = defaultdict(lambda: defaultdict(int))
for a in LIVE:
    t = a['targets'] if isinstance(a['targets'], list) else [a['targets']]
    for x in t:
        if '(Gốc)' in x:
            y = x.split()[0]
            for cap, (lo, hi) in CAP.items():
                if (a.get('age_min') or 0) <= hi and (a.get('age_max') or 99) >= lo:
                    goc[y][cap] += 1
print('== Độ phủ')
print(f'  Hoạt động đang dùng: {len(LIVE)}; mã đề xuất giữ chỗ trong chuyên đề: {len(DE_XUAT)}; có hỗn hợp: {sum(1 for a in LIVE if a.get("hon_hop_ren_luyen") is not None)}; '
      f'có nét chính: {sum(1 for a in LIVE if a.get("net_chinh"))}; còn ô đỏ: {sum(1 for a in LIVE if a.get("ai_suy_ra"))}')
print(f'  Yếu tố Bảng 1 có dòng UT: {sum(1 for e in E if e["code"] in nhom)}/{len(E)}')
noG = [e['code'] for e in E if nhom.get(e['code']) in ('A', 'B') and not goc[e['code']]]
print(f'  Yếu tố nhóm A, B chưa có hoạt động Gốc: {noG or "không có"}')
if noG:
    WARN.append(f'yếu tố nhóm A, B chưa có hoạt động Gốc: {noG}')
empty = [(e['code'], c) for e in E for c in CAP if not goc[e['code']][c]]
print(f'  Ô yếu tố × cấp học chưa có hoạt động Gốc: {len(empty)}' + (f' ({", ".join(f"{y}/{c}" for y, c in empty[:12])}{"…" if len(empty) > 12 else ""})' if empty else ''))
one = sorted(e['code'] for e in E if 0 < sum(goc[e['code']].values()) and max(goc[e['code']].values()) == 1)
print(f'  Yếu tố chỉ có 1 hoạt động Gốc ở mỗi cấp: {len(one)}')
lack = [r[1] for r in TG if r[0] in ('A', 'B') and not all((r[i] or '').strip() for i in (7, 8, 9))]
print(f'  Dòng mốc nhóm A, B thiếu mốc ở một cấp học (knowledge.muc_tieu_luong_3.v3.json): {lack or "không có"}')
if BT:
    print(f'  Bảng biến thể: {len(BT)} biến thể cho {len({b["ma_hd"] for b in BT})} hoạt động; giai đoạn: {len(GD)}')
    co_gd = {g.get('ma_bien_the') for g in GD}
    thieu = [b['ma'] for b in BT if b['ma'] not in co_gd]
    print(f'  Biến thể chưa có giai đoạn: {len(thieu)}' + (f' (ví dụ {", ".join(thieu[:5])})' if thieu else ''))
# Nhóm trải nghiệm (L3-06): số hoạt động mỗi nhóm ở đầu và cuối tiểu học; trống = không phải hoạt động trải nghiệm
NHOM_TN6 = ['the_thao', 'nghe_thuat', 'khoa_hoc_cong_nghe', 'thien_nhien', 'cong_dong', 'nghe_kinh_doanh', 'tri_tue']
for tuoi in (6, 10):
    dem = {n: sum(1 for a in LIVE if n in (a.get('nhom_trai_nghiem') or [])
                  and (a.get('age_min') or 0) <= tuoi <= (a.get('age_max') or 99)) for n in NHOM_TN6}
    print(f'  Nhóm trải nghiệm, {tuoi} tuổi: ' + ', '.join(f'{n} {c}' for n, c in dem.items()))
print(f'  Hoạt động không thuộc nhóm trải nghiệm nào: {sum(1 for a in LIVE if not a.get("nhom_trai_nghiem"))}')

if WARN:
    print(f'== Cảnh báo: {len(WARN)}')
    for w in WARN:
        print('  ', w)
if ERR:
    print(f'== LỖI: {len(ERR)}')
    for e in ERR:
        print('  ', e)
    sys.exit(1)
print('== Kho dữ liệu: 0 lỗi liên kết, 0 mã nguồn thiếu.')
