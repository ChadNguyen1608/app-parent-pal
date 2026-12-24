#!/usr/bin/env python3
"""Chuyển các bảng Excel duyệt (../human-review-table/) thành dữ liệu JSON cho AI (thư mục này).

Cách dùng (chạy từ bất kỳ đâu):
    python3 excel-to-json.py            # chỉ kiểm tra: in các thay đổi, không ghi file; thoát mã 1 nếu Excel và JSON lệch (CI)
    python3 excel-to-json.py --write    # ghi các thay đổi vào file JSON
    python3 excel-to-json.py --excel <thư mục>   # đọc Excel ở thư mục khác (để thử)

Nguyên tắc:
- Excel là bản chuẩn cho các cột người duyệt sửa. JSON có thể giữ thêm trường kỹ thuật không có trong Excel;
  script chỉ cập nhật trường tương ứng với cột Excel, giữ nguyên trường khác. Trường xếp lịch của Bảng 3
  (thời lượng, tần suất, khung giờ, chi phí, địa điểm, an toàn) nằm ở sheet "Xếp lịch" từ 11/12/2026.
- Bản ghi khớp theo mã (cột "Mã"/"code"). Mã không bao giờ đánh số lại.
  * Dòng có mã mới trong Excel  -> thêm bản ghi mới, báo các trường kỹ thuật còn thiếu.
  * Mã có trong JSON mà không có trong Excel -> giữ nguyên, chỉ cảnh báo (không xóa).
- Ô ghi bằng tên (phương pháp, dụng cụ, hoạt động, yếu tố) được đổi về mã. Tên không tìm thấy -> lỗi, không ghi gì.
- Sheet "Hoạt động – Target" (mapping, D-97): mỗi dòng một liên kết, khóa là cặp mã hoạt động + mã Target. Liên kết không phải
  mã ổn định: dòng bị xóa trong Excel thì mất khỏi JSON. knowledge.hoat_dong_component.v1.json sinh từ mapping, không nhập tay.
- Các cột tính sẵn (số bài luyện, số hoạt động dùng, "Dùng trong...", "Ý kiến người duyệt"...) chỉ để đọc, script bỏ qua.
  Ý kiến người duyệt được in ra cuối báo cáo.
Cần: Python 3.9+, openpyxl.
"""
import json, os, re, sys, unicodedata
from collections import defaultdict

try:
    from openpyxl import load_workbook
except ImportError:
    sys.exit('Thiếu thư viện openpyxl: pip install openpyxl')

HERE = os.path.dirname(os.path.abspath(__file__))
XL = os.path.join(HERE, '..', 'human-review-table')
if '--excel' in sys.argv:  # thư mục Excel khác, dùng khi thử
    XL = sys.argv[sys.argv.index('--excel') + 1]
WRITE = '--write' in sys.argv

ERR, WARN, CHG, NOTE = [], [], [], []
CODE_RE = re.compile(r'\b(?:[A-Z]{1,4}\d{0,2}-[A-Z0-9.]+|NG-\d+|N\d+)\b')


def nfc(s):
    return unicodedata.normalize('NFC', s) if isinstance(s, str) else s


def txt(v):
    """Chuẩn hóa ô: None/'' -> '', bỏ khoảng trắng đầu cuối."""
    if v is None:
        return ''
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    return nfc(str(v)).strip()


def same(a, b):
    na = '' if a in (None, [], {}) else a
    nb = '' if b in (None, [], {}) else b
    if isinstance(na, str) and isinstance(nb, str):
        return na.replace('**', '').strip() == nb.replace('**', '').strip()
    return na == nb


def load(name):
    with open(os.path.join(HERE, name), encoding='utf-8') as f:
        return json.load(f)


DATA = {n: load(n) for n in ['knowledge.yeu_to.v5.json', 'knowledge.hoat_dong.v5.json', 'knowledge.phuong_phap.v5.json', 'knowledge.dung_cu_ky_thuat.v5.json', 'knowledge.bai_luyen.v5.json',
                             'knowledge.chu_de.v5.json', 'knowledge.tinh_huong_tam.v5.json', 'knowledge.moi_truong_chu_the.v2.json', 'knowledge.uu_tien_ky_nang.v1.json', 'knowledge.chuyen_de_du_hoc.v1.json', 'knowledge.muc_tieu_luong_3.v3.json', 'knowledge.clb.v1.json',
                             'knowledge.bien_the_hoat_dong.v1.json', 'knowledge.giai_doan_bien_the.v1.json', 'knowledge.cap_tuong_dong.v1.json', 'knowledge.net_con_thich.v1.json', 'knowledge.tham_so_lich.v1.json',
                             'knowledge.hoat_dong_target.v1.json', 'knowledge.hoat_dong_component.v1.json']}
# Danh mục sinh từ Registry taxonomy (taxonomy-to-json.py); ở đây chỉ đọc.
TARGET = {t['ma']: t for t in load('knowledge.target.v1.json')}
COMPONENT = {c['ma']: c for c in load('knowledge.component.v1.json')}
DIRTY = set()


# ---------------------------------------------------------------- đọc sheet
def open_sheet(fname, prefix, first_header):
    path = os.path.join(XL, fname)
    wb = load_workbook(path, data_only=True)
    ws = next((s for s in wb.worksheets if nfc(s.title).startswith(prefix)), None)
    if ws is None:
        ERR.append(f'{fname}: không thấy sheet bắt đầu bằng "{prefix}"')
        return [], {}
    rows = list(ws.iter_rows(values_only=True))
    for i, r in enumerate(rows[:10]):
        if r and txt(r[0]) == first_header:
            hdr = [txt(x) for x in r]
            out = []
            for j, row in enumerate(rows[i + 1:], start=i + 2):
                rec = {h: row[k] if k < len(row) else None for k, h in enumerate(hdr) if h}
                rec['__row'] = j
                out.append(rec)
            return out, {'file': fname, 'sheet': ws.title}
    ERR.append(f'{fname} / {ws.title}: không thấy dòng tiêu đề bắt đầu bằng "{first_header}"')
    return [], {}


RED_RGB = 'FFC7CE'  # ô tô đỏ = giá trị AI tự suy, chưa duyệt
RED = defaultdict(lambda: defaultdict(set))   # RED[bảng JSON][mã] = {trường có ô đỏ}
RED_TABLES = set()


def red_cells(table, fname, prefix, first_header, fields):
    """Đọc màu ô: ô tô đỏ ghi tên trường vào RED[table][mã]. fields: {cột Excel: tên trường JSON}."""
    RED_TABLES.add(table)
    wb = load_workbook(os.path.join(XL, fname))
    ws = next((s for s in wb.worksheets if nfc(s.title).startswith(prefix)), None)
    if ws is None:
        return
    hdr = None
    for row in ws.iter_rows():
        if hdr is None:
            if txt(row[0].value) == first_header:
                hdr = [txt(c.value) for c in row]
            continue
        key = txt(row[0].value)
        if not key:
            continue
        for c, h in zip(row, hdr):
            rgb = (c.fill.fgColor.rgb or '') if c.fill and c.fill.fill_type == 'solid' else ''
            if h in fields and isinstance(rgb, str) and rgb.upper().endswith(RED_RGB):
                RED[table][key].add(fields[h])


def apply_red():
    """Ghi trường ai_suy_ra (danh sách trường còn chờ duyệt) theo màu ô."""
    for table in sorted(RED_TABLES):
        for rec in DATA[table]:
            k = rec.get('code') or rec.get('ma')
            new = sorted(RED[table].get(k, set()))
            if (rec.get('ai_suy_ra') or []) != new and not (rec.get('trang_thai') == 'chuyen_sang_cong_cu' and not new):
                apply(table, k, rec, 'ai_suy_ra', new, {'sheet': 'màu ô'}, '-', 'ô đỏ')


def where(loc, row, col):
    return f'{loc["file"]} / {loc["sheet"]} / dòng {row} / cột "{col}"'


# ---------------------------------------------------------------- tra tên -> mã
class Lookup:
    def __init__(self, label):
        self.label, self.by_name, self.codes = label, {}, set()

    def add(self, code, name):
        self.codes.add(code)
        if name:
            self.by_name.setdefault(nfc(name).strip().lower(), set()).add(code)

    def code(self, s, loc, row, col):
        s = nfc(s).strip()
        if s in self.codes:
            return s
        hit = self.by_name.get(s.lower())
        if hit and len(hit) == 1:
            return next(iter(hit))
        if hit:
            ERR.append(f'{where(loc, row, col)}: tên "{s}" trùng nhiều mã {sorted(hit)}; ghi mã thay cho tên')
        else:
            ERR.append(f'{where(loc, row, col)}: không tìm thấy {self.label} "{s}"')
        return None


def split(v, sep='; '):
    """Tách theo dấu phân cách, bỏ qua dấu nằm trong ngoặc: "Kumon (học theo phiếu, tăng dần)" là một mục."""
    s = txt(v)
    if not s:
        return []
    if sep == '\n':
        parts = s.splitlines()
    else:
        parts, depth, cur, i = [], 0, '', 0
        while i < len(s):
            ch = s[i]
            depth += ch == '('
            depth -= ch == ')'
            if depth == 0 and s.startswith(sep, i):
                parts.append(cur)
                cur, i = '', i + len(sep)
                continue
            cur += ch
            i += 1
        parts.append(cur)
    return [p.strip() for p in parts if p.strip()]


def LST(field, sep='; '):
    """Cột danh sách chữ. Nếu ô đúng bằng danh sách cũ nối lại thì không đổi (mục có thể chứa dấu phân cách)."""
    def f(v, r, row, col):
        old = r.get(field) or []
        if txt(v) == sep.join(old):
            return []
        return [(field, split(v, sep))]
    return f


def bullets(v):
    return [re.sub(r'^[•\-]\s*', '', x).strip() for x in split(v, '\n')]


def codes_in(v):
    """Lấy các mã đứng đầu mỗi mục trong ô dạng "MÃ tên; MÃ tên"."""
    out = []
    for part in split(v):
        m = re.match(r'([A-Z]{1,5}\d{0,2}-[A-Z0-9.]+)', part)
        if m:
            out.append(m.group(1))
    return out


def names_to_codes(v, lk, loc, row, col, sep='; '):
    res = [lk.code(x, loc, row, col) for x in split(v, sep)]
    return None if None in res else res


# ---------------------------------------------------------------- áp thay đổi
def apply(table, key, rec, field, new, loc, row, col):
    old = rec.get(field)
    if same(old, new):
        return
    rec[field] = new
    DIRTY.add(table)
    CHG.append(f'{table} {key}.{field}: {short(old)} → {short(new)}  ({loc["sheet"]}, dòng {row}, cột "{col}")')


def short(v):
    s = json.dumps(v, ensure_ascii=False) if not isinstance(v, str) else v
    s = s.replace('\n', ' ⏎ ')
    return (s[:70] + '…') if len(s) > 70 else (s or '∅')


def sync(table, records, key_field, rows, loc, mapping, key_of=None, new_record=None):
    """mapping: {cột Excel: hàm(cell, rec, row, col) -> list[(field, value)] | None}."""
    idx = {r[key_field]: r for r in records}
    seen, fresh = set(), []
    known = set().union(*[set(r) for r in records]) if records else set()
    for x in rows:
        key = key_of(x) if key_of else txt(x.get(list(x.keys())[0]))
        if not key:
            continue
        seen.add(key)
        rec = idx.get(key)
        if rec is None:
            rec = new_record(key) if new_record else {key_field: key}
            records.append(rec)
            idx[key] = rec
            DIRTY.add(table)
            CHG.append(f'{table} {key}: BẢN GHI MỚI ({loc["sheet"]}, dòng {x["__row"]})')
            fresh.append((key, rec))
        for col, fn in mapping.items():
            if col not in x:
                ERR.append(f'{loc["file"]} / {loc["sheet"]}: thiếu cột "{col}"')
                continue
            out = fn(x[col], rec, x['__row'], col)
            for field, val in (out or []):
                apply(table, key, rec, field, val, loc, x['__row'], col)
    for key, rec in fresh:
        lack = sorted(f for f in known - set(rec) if not f.startswith('__'))
        if lack:
            WARN.append(f'{table} {key}: bản ghi mới còn thiếu các trường {lack[:12]}{"…" if len(lack) > 12 else ""}; điền ở Excel (nếu có cột) hoặc trong JSON')
    missing = [k for k in idx if k not in seen and idx[k].get('trang_thai') != 'chuyen_sang_cong_cu']
    if missing:
        WARN.append(f'{table}: {len(missing)} mã có trong JSON nhưng không có trong Excel (giữ nguyên): {", ".join(missing[:10])}{"…" if len(missing) > 10 else ""}')
    return seen


def comments(rows, loc, col='Ý kiến người duyệt'):
    for x in rows:
        if txt(x.get(col)):
            NOTE.append(f'{loc["sheet"]} {txt(list(x.values())[0])}: {txt(x[col])}')


T = lambda field: (lambda v, r, row, col: [(field, txt(v))])            # cột chữ
BUL = lambda field: (lambda v, r, row, col: [(field, bullets(v))])      # cột gạch đầu dòng


def REF(field, lk, loc, sep='; ', many=True, join=None):
    def f(v, r, row, col):
        if many:
            codes = names_to_codes(v, lk(), loc(), row, col, sep)
            if codes is None:
                return None
            return [(field, join.join(codes) if join else codes)]
        s = txt(v)
        c = lk().code(s, loc(), row, col) if s else ''
        return None if c is None else [(field, c)]
    return f


# Bảng tra tên -> mã dựng từ JSON TRƯỚC khi đồng bộ, rồi thêm tên mới sau khi đồng bộ.
# Nhờ vậy khi đổi tên một hoạt động ở sheet của nó, các sheet khác còn ghi tên cũ vẫn tra được.
LK_E, LK_M, LK_T, LK_A, LK_ALIVE = (Lookup(x) for x in ('yếu tố', 'phương pháp', 'dụng cụ – kỹ thuật', 'hoạt động', 'hoạt động'))


def fill(lk, recs, name='name', keep=lambda r: True):
    for r in recs:
        if keep(r):
            lk.add(r.get('code'), r.get(name))
            lk.add(r.get('code'), r.get('ten_cu'))   # tên cũ vẫn tra được, để sheet khác chưa sửa tên không bị lỗi


def RENAME(field='name'):
    """Đổi tên: tên cũ được giữ ở trường ten_cu (nếu chưa có) để các sheet khác còn ghi tên cũ vẫn tra được."""
    def f(v, r, row, col):
        new, old = txt(v), r.get(field)
        if same(old, new):
            return []
        out = [(field, new)]
        if old and not r.get('ten_cu'):
            out.append(('ten_cu', old))
        return out
    return f


def fill_all():
    fill(LK_E, DATA['knowledge.yeu_to.v5.json']); fill(LK_M, DATA['knowledge.phuong_phap.v5.json']); fill(LK_T, DATA['knowledge.dung_cu_ky_thuat.v5.json'])
    fill(LK_A, DATA['knowledge.hoat_dong.v5.json'])
    fill(LK_ALIVE, DATA['knowledge.hoat_dong.v5.json'], keep=lambda r: r.get('trang_thai') != 'chuyen_sang_cong_cu')


fill_all()

def ten_cu(v, r, row, col):
    # Ô "Tên cũ" để trống thì giữ nguyên (không xóa tên cũ qua Excel).
    old = r.get('ten_cu', '') if r.get('ten_cu') != r.get('name') else ''
    return [] if not txt(v) or same(old, txt(v)) else [('ten_cu', txt(v))]



# ================================================================ Bảng 1
E = DATA['knowledge.yeu_to.v5.json']
rows, L1 = open_sheet('cau-truc-bang-01-con-nguoi.xlsx', 'Trụ cột', 'code')
PILLAR = {txt(x['code']): txt(x.get('name')) for x in rows if txt(x.get('code'))}
rows, L = open_sheet('cau-truc-bang-01-con-nguoi.xlsx', 'Yếu tố', 'code')


def core(v, r, row, col):
    c = txt(v)
    if c == (r.get('core') or '').split(' ')[0]:
        return []
    if c not in PILLAR:
        ERR.append(f'{where(L, row, col)}: không có trụ cột "{c}"')
        return None
    return [('core', f'{c} {PILLAR[c]}')]


# Cột tên ở Bảng 1 có thể kèm ghi chú tên gọi khác ("CN gọi: …"): bỏ phần ghi chú.
# Các cột định nghĩa, gồm, không gồm, cảnh báo còn lẫn ghi chú nguồn ("Bản HC 23/11") nên chưa chuyển sang JSON.
# Đổi tên yếu tố: RENAME giữ tên cũ ở ten_cu để các bảng còn ghi tên cũ vẫn tra được.
first_line = lambda v, r, row, col: RENAME()(re.sub(r'\s*CN gọi:.*$', '', txt(v).splitlines()[0]).strip() if txt(v) else '', r, row, col)
sync('knowledge.yeu_to.v5.json', E, 'code', rows, L, {'name': first_line, 'core': core})

fill_all()

# ================================================================ Bảng 4: phương pháp, dụng cụ (trước Bảng 3 vì Bảng 3 trỏ tới)
M = DATA['knowledge.phuong_phap.v5.json']
rows, L = open_sheet('cau-truc-bang-04-phuong-phap.xlsx', 'Phương pháp', 'Mã')


def nguon(field, empty_label):
    def f(v, r, row, col):
        s = txt(v)
        return [(field, [] if s in ('', empty_label) else split(s, ', '))]
    return f


sync('knowledge.phuong_phap.v5.json', M, 'code', rows, L, {
    'Phương pháp / Mô hình': RENAME(), 'Cách làm (cơ chế)': T('mech'), 'Mức bằng chứng, giới hạn': T('bang_chung'),
    'Nguồn': nguon('nguon', 'chưa có nguồn trong kho')})
comments(rows, L)
fill_all()

TO = DATA['knowledge.dung_cu_ky_thuat.v5.json']
rows, L = open_sheet('cau-truc-bang-04-phuong-phap.xlsx', 'Dụng cụ', 'Mã')
rows = [x for x in rows if txt(x.get('Loại')) != 'Chuyển từ hoạt động']
LOAI = {'Dụng cụ': 'dung_cu', 'Kỹ thuật': 'ky_thuat'}


def loai(v, r, row, col):
    s = txt(v)
    if s not in LOAI and s not in LOAI.values():
        ERR.append(f'{where(L, row, col)}: Loại phải là "Dụng cụ" hoặc "Kỹ thuật"')
        return None
    return [('loai', LOAI.get(s, s))]


def how(v, r, row, col):
    old = r.get('how') or r.get('mo_ta') or ''
    return [] if same(old, txt(v)) else [('how', txt(v))]


TOOL_COLS = {'Phương pháp': 'models', 'Ai dùng': 'who', 'Lúc dùng': 'tod', 'Thời lượng': 'dur', 'Tần suất': 'freq',
             'Tình huống': 'sit', 'Hoạt động dùng kèm': 'acts', 'Chống chỉ định, lưu ý': 'contra', 'Ở Việt Nam': 'vn',
             'Bằng chứng': 'ev', 'Tránh khi (tình huống)': 'avoid', 'Ghi chú': 'note'}
sync('knowledge.dung_cu_ky_thuat.v5.json', TO, 'code', rows, L, {
    'Tên': RENAME(), 'Tên cũ': ten_cu, 'Loại': loai, 'Cách dùng': how, 'Lưu ý theo tuổi': T('luu_y'),
    'Tuổi': T('age'), 'Nguồn': nguon('nguon', 'chưa ghi nguồn'), **{h: T(f) for h, f in TOOL_COLS.items()}})
red_cells('knowledge.dung_cu_ky_thuat.v5.json', 'cau-truc-bang-04-phuong-phap.xlsx', 'Dụng cụ', 'Mã', {'Tuổi': 'age', **TOOL_COLS})
comments(rows, L)
fill_all()

# ================================================================ Bảng 3
A = DATA['knowledge.hoat_dong.v5.json']
rows, L = open_sheet('cau-truc-bang-03-hoat-dong.xlsx', 'Hoạt động (', 'Mã')


def tuoi(v, r, row, col):
    s = txt(v)
    if s == f"{r.get('age_min')}–{r.get('age_max') or '18'}":
        return []
    m = re.match(r'^(\d+)\s*[–-]\s*(\d+)$', s)
    if not m:
        ERR.append(f'{where(L, row, col)}: tuổi phải dạng "6–11", đang là "{s}"')
        return None
    lo, hi = int(m.group(1)), int(m.group(2))
    return [('age_min', lo), ('age_max', None if hi == 18 and r.get('age_max') is None else hi)]


def targets(kind):
    tag = '(Gốc)' if kind == 'goc' else '(Nhánh)'

    def f(v, r, row, col):
        codes = names_to_codes(v, LK_E, L, row, col)
        if codes is None:
            return None
        old = r.get('targets') or []
        cur = [t.split()[0] for t in old if tag in t]
        if cur == codes:
            return []
        keep = [t for t in old if tag not in t]
        new = [next((t for t in old if t.startswith(c + ' ') and tag in t), f'{c} {next(e["name"] for e in E if e["code"] == c)} {tag}') for c in codes]
        return [('targets', (new + keep) if kind == 'goc' else (keep + new))]
    return f


def mh_phu(v, r, row, col):
    codes = names_to_codes(v, LK_M, L, row, col, ', ')
    if codes is None:
        return None
    old = [x.strip() for x in (r.get('mh_phu') or '').split(',') if x.strip()]
    return [] if old == codes else [('mh_phu', ', '.join(codes))]


sync('knowledge.hoat_dong.v5.json', A, 'code', rows, L, {
    'Hoạt động': RENAME(), 'Tên cũ': ten_cu, 'Tuổi': tuoi, 'Mục tiêu chính': targets('goc'), 'Mục tiêu phụ': targets('nhanh'),
    'Tổ chức': T('to_chuc'), 'Tính chất': T('tinh_chat'), 'Động/Tĩnh': T('dong_tinh'),
    'Phương pháp chính': REF('mh_chinh', lambda: LK_M, lambda: L, many=False), 'Phương pháp phụ': mh_phu,
    'Hướng dẫn triển khai': T('huong_dan_trien_khai'), 'Quy tắc an toàn': BUL('quy_tac_an_toan'),
    'Dụng cụ – kỹ thuật': REF('cong_cu_kem', lambda: LK_T, lambda: L),
    'Chủ đề môn học': LST('chu_de', ', ')},
    new_record=lambda k: {'code': k, 'group': k.split('-')[0], 'targets': [], 'bai_luyen': [], 'cong_cu_kem': [], 'chu_de': [],
                          'trang_thai': 'moi_nhap'})
comments(rows, L)
fill_all()

# Sheet "Xếp lịch": các trường thuật toán dùng để xếp lịch và lọc (trước 11/12/2026 chỉ có trong JSON).
rows, L = open_sheet('cau-truc-bang-03-hoat-dong.xlsx', 'Xếp lịch', 'Mã')


def INT(field):
    def f(v, r, row, col):
        s = txt(v)
        if not s:
            return [(field, None)]
        if not re.fullmatch(r'\d+', s):
            ERR.append(f'{where(L, row, col)}: phải là số nguyên, đang là "{s}"')
            return None
        return [(field, int(s))]
    return f


def BOOL(field):
    def f(v, r, row, col):
        s = txt(v).lower()
        if s not in ('có', 'không', ''):
            ERR.append(f'{where(L, row, col)}: ghi "có" hoặc "không", đang là "{txt(v)}"')
            return None
        return [(field, s == 'có')]
    return f


def ENUM(field, labels):
    """Ô ghi nhãn tiếng Việt; JSON lưu mã. labels: {mã: nhãn}."""
    back = {nfc(lb).lower(): code for code, lb in labels.items()}

    def f(v, r, row, col):
        s = txt(v).lower()
        if s not in back:
            ERR.append(f'{where(L, row, col)}: chỉ nhận {" / ".join(labels.values())}, đang là "{txt(v)}"')
            return None
        return [(field, back[s])]
    return f


KHOI_LICH = {'hoc_them': 'Học thêm', 'choi_va_nghi': 'Chơi và nghỉ', 'man_hinh_co_muc_dich': 'Màn hình có mục đích', 'viec_nha': 'Việc nhà'}
LOAI_NGAY = {'ca_tuan': 'cả tuần', 'cuoi_tuan': 'cuối tuần'}
MAN_HINH = {'khong': 'không', 'mot_phan': 'một phần', 'chinh': 'chính'}
TOD = {'sang', 'giua_gio', 'chieu', 'toi', 'truoc_ngu'}


def khung_gio(v, r, row, col):
    s = txt(v)
    bad = [x for x in split(s, ', ') if x not in TOD]
    if bad:
        ERR.append(f'{where(L, row, col)}: khung giờ không hợp lệ {bad}; chỉ nhận {", ".join(sorted(TOD))}')
        return None
    return [('tod', s)]


def chan_thuong(v, r, row, col):
    s = txt(v)
    if not s:
        return [('canh_bao_chan_thuong', None)]
    m = re.match(r'^(vua|cao)\s*:\s*(.+)$', s, re.S)
    if not m:
        ERR.append(f'{where(L, row, col)}: dạng "mức: nội dung", mức là vua hoặc cao')
        return None
    return [('canh_bao_chan_thuong', {'muc': m.group(1), 'noi_dung': m.group(2).strip()})]


sync('knowledge.hoat_dong.v5.json', A, 'code', rows, L, {
    'Nhóm': T('group_name'),
    'Phút mỗi buổi: ít nhất': INT('s_min'), 'Phút mỗi buổi: nhiều nhất': INT('s_max'),
    'Buổi mỗi tuần: ít nhất': INT('w_min'), 'Buổi mỗi tuần: nhiều nhất': INT('w_max'),
    'Buổi mỗi tháng: ít nhất': INT('per_month_min'), 'Buổi mỗi tháng: nhiều nhất': INT('per_month_max'), 'Ghi chú thời lượng': T('session_text'), 'Ghi chú tần suất': T('freq_note'),
    'Khung giờ': khung_gio, 'Loại ngày': ENUM('loai_ngay', LOAI_NGAY), 'Khối lịch': ENUM('khoi_lich', KHOI_LICH),
    'Khối lịch: ghi chú': T('khoi_lich_ghi_chu'), 'Cường độ': T('intensity'),
    'Có huấn luyện viên': BOOL('coach'), 'Người tham gia': T('participants'), 'Cần người chơi cùng': T('can_nguoi_choi_cung'),
    'Giám sát': T('supervision'), 'Vai trò người lớn': T('adult'), 'Địa điểm': T('location'), 'Chỗ cần (m²)': INT('space'), 'Dùng màn hình': ENUM('dung_man_hinh', MAN_HINH),
    'Dụng cụ': T('equipment'), 'Phụ thuộc thời tiết': BOOL('weather'), 'Mức chi phí': INT('cost_level'),
    'Ghi chú chi phí': T('cost_note'), 'Bản ngắn 5–10 phút': T('bien_the_ngan'),
    'Chuyển tiếp (khởi động, hạ nhiệt)': T('transition'), 'Hợp với trẻ': T('fit'), 'Sản phẩm tạo ra': T('output'),
    'Chống chỉ định': T('contra'), 'Cảnh báo chấn thương': chan_thuong, 'Vùng chịu tải': LST('vung_chiu_tai', ', '),
    'Ít va đập': BOOL('it_va_dap'), 'Điều kiện tránh': LST('dieu_kien_tranh', ', '), 'Nguồn': LST('nguon', ', ')})
red_cells('knowledge.hoat_dong.v5.json', 'cau-truc-bang-03-hoat-dong.xlsx', 'Xếp lịch', 'Mã', {
    'Nhóm': 'group_name', 'Phút mỗi buổi: ít nhất': 's_min', 'Phút mỗi buổi: nhiều nhất': 's_max', 'Buổi mỗi tuần: ít nhất': 'w_min',
    'Buổi mỗi tuần: nhiều nhất': 'w_max', 'Buổi mỗi tháng: ít nhất': 'per_month_min', 'Buổi mỗi tháng: nhiều nhất': 'per_month_max',
    'Ghi chú thời lượng': 'session_text', 'Ghi chú tần suất': 'freq_note', 'Khung giờ': 'tod', 'Loại ngày': 'loai_ngay',
    'Khối lịch': 'khoi_lich', 'Khối lịch: ghi chú': 'khoi_lich_ghi_chu', 'Cường độ': 'intensity', 'Có huấn luyện viên': 'coach',
    'Người tham gia': 'participants', 'Cần người chơi cùng': 'can_nguoi_choi_cung', 'Giám sát': 'supervision', 'Vai trò người lớn': 'adult',
    'Địa điểm': 'location', 'Chỗ cần (m²)': 'space', 'Dùng màn hình': 'dung_man_hinh', 'Dụng cụ': 'equipment',
    'Phụ thuộc thời tiết': 'weather', 'Mức chi phí': 'cost_level', 'Ghi chú chi phí': 'cost_note', 'Bản ngắn 5–10 phút': 'bien_the_ngan',
    'Chuyển tiếp (khởi động, hạ nhiệt)': 'transition', 'Hợp với trẻ': 'fit', 'Sản phẩm tạo ra': 'output', 'Chống chỉ định': 'contra',
    'Cảnh báo chấn thương': 'canh_bao_chan_thuong', 'Vùng chịu tải': 'vung_chiu_tai', 'Ít va đập': 'it_va_dap',
    'Điều kiện tránh': 'dieu_kien_tranh', 'Nguồn': 'nguon'})
red_cells('knowledge.hoat_dong.v5.json', 'cau-truc-bang-03-hoat-dong.xlsx', 'Hoạt động (', 'Mã', {
    'Hoạt động': 'name', 'Tuổi': 'age_min', 'Mục tiêu chính': 'targets', 'Mục tiêu phụ': 'targets', 'Tổ chức': 'to_chuc',
    'Tính chất': 'tinh_chat', 'Động/Tĩnh': 'dong_tinh', 'Phương pháp chính': 'mh_chinh', 'Phương pháp phụ': 'mh_phu',
    'Hướng dẫn triển khai': 'huong_dan_trien_khai', 'Quy tắc an toàn': 'quy_tac_an_toan', 'Dụng cụ – kỹ thuật': 'cong_cu_kem',
    'Chủ đề môn học': 'chu_de'})
for a in A:  # E6: tập có huấn luyện viên tính vào Học thêm
    if a.get('coach') and a.get('khoi_lich') != 'hoc_them' and a.get('trang_thai') != 'chuyen_sang_cong_cu':
        WARN.append(f'knowledge.hoat_dong.v5.json {a["code"]}: có huấn luyện viên nhưng khối lịch không phải Học thêm (quy tắc E6)')

# Sheet "Hỗn hợp & nét": dữ liệu cho thuật toán (handoff thuật toán v2: HO-01, HO-04, HO-06, HO-10, HO-20).
rows, L = open_sheet('cau-truc-bang-03-hoat-dong.xlsx', 'Hỗn hợp', 'Mã')
NET_MOI = {'chien_thuat', 'doi_khang', 'doc_y_nguoi_khac', 'co_luat_ro', 'co_thang_thua', 'lap_ke_hoach', 'cam_thu_tham_my', 'cham_soc'}
NET_SUY = {'van_dong', 'tinh', 'mot_minh', 'nhom', 'san_pham', 'kham_pha', 'luyen_lap', 'ngoai_troi'}
NHOM_TN = {'the_thao', 'nghe_thuat', 'khoa_hoc_cong_nghe', 'thien_nhien', 'cong_dong', 'nghe_kinh_doanh', 'tri_tue'}
LOAI_TAI = {'dau_oc': 'đầu óc', 'the_chat': 'thể chất', 'nhe': 'nhẹ'}
LAM_CHUNG = {'duoc': 'được', 'giao_vai': 'giao vai', 'khong': 'không'}


def CODES(field, allowed, lo=0, hi=99):
    def f(v, r, row, col):
        xs = split(v, ', ')
        bad = [x for x in xs if x not in allowed]
        if bad or not lo <= len(xs) <= hi:
            ERR.append(f'{where(L, row, col)}: giá trị {bad or xs} không hợp lệ; chỉ nhận {", ".join(sorted(allowed))}'
                       + (f', từ {lo} đến {hi} mục' if lo or hi < 99 else ''))
            return None
        return [(field, xs)]
    return f


def hd_ref(v, r, row, col):
    s = txt(v)
    if s and s not in {a['code'] for a in A}:
        ERR.append(f'{where(L, row, col)}: không có hoạt động mã "{s}"')
        return None
    return [('phuong_an_mua', s or None)]


sync('knowledge.hoat_dong.v5.json', A, 'code', rows, L, {
    'Rèn luyện %': INT('hon_hop_ren_luyen'), 'Giải trí %': INT('hon_hop_giai_tri'), 'Nghỉ %': INT('hon_hop_nghi'),
    'Loại tải': ENUM('loai_tai', LOAI_TAI), 'Có cảm xúc mạnh': BOOL('cam_xuc'), 'Vận động nhẹ': BOOL('van_dong_nhe'),
    'Mang theo được': BOOL('mang_theo_duoc'), 'Phút tắm sau': INT('phut_tam_sau'), 'Phương án ngày mưa': hd_ref,
    'Nhóm trải nghiệm': CODES('nhom_trai_nghiem', NHOM_TN), 'Làm chung anh chị em': ENUM('lam_chung_anh_chi_em', LAM_CHUNG),
    'Nét': CODES('net', NET_MOI), 'Nét chính': CODES('net_chinh', NET_MOI | NET_SUY, 1, 2)})
red_cells('knowledge.hoat_dong.v5.json', 'cau-truc-bang-03-hoat-dong.xlsx', 'Hỗn hợp', 'Mã', {
    'Rèn luyện %': 'hon_hop_ren_luyen', 'Giải trí %': 'hon_hop_giai_tri', 'Nghỉ %': 'hon_hop_nghi', 'Loại tải': 'loai_tai',
    'Có cảm xúc mạnh': 'cam_xuc', 'Vận động nhẹ': 'van_dong_nhe', 'Mang theo được': 'mang_theo_duoc', 'Phút tắm sau': 'phut_tam_sau',
    'Phương án ngày mưa': 'phuong_an_mua', 'Nhóm trải nghiệm': 'nhom_trai_nghiem', 'Làm chung anh chị em': 'lam_chung_anh_chi_em',
    'Nét': 'net', 'Nét chính': 'net_chinh'})
for a in A:  # hỗn hợp: đủ ba phần, tổng 100
    hh = [a.get(k) for k in ('hon_hop_ren_luyen', 'hon_hop_giai_tri', 'hon_hop_nghi')]
    if a.get('trang_thai') != 'chuyen_sang_cong_cu' and any(x is not None for x in hh) and (None in hh or sum(hh) != 100):
        ERR.append(f'knowledge.hoat_dong.v5.json {a["code"]}: hỗn hợp rèn luyện / giải trí / nghỉ phải đủ ba số, tổng 100 (đang là {hh})')

# ================================================================ Hoạt động – Target (mapping, D-97)
VAI_TRO = {'Primary': 'primary', 'Supporting': 'supporting', 'Suggested': 'suggested'}
TT_MAP = {'chờ duyệt': 'cho_duyet', 'đã duyệt': 'da_duyet'}
MAP_FILE, COMP_FILE = 'knowledge.hoat_dong_target.v1.json', 'knowledge.hoat_dong_component.v1.json'


def mapping_sheet():
    """Đọc sheet mapping. Cột Hoạt động, Target, Yếu tố, Component chỉ để đọc: ô có chữ mà sai so với danh mục là LỖI
    (cách duy nhất phát hiện gõ nhầm Mã Target); ô để trống chỉ cảnh báo, nên đổi mã thì xóa trống ba ô này cũng được."""
    fname = 'cau-truc-bang-03-hoat-dong.xlsx'
    ws = next((w for w in load_workbook(os.path.join(XL, fname)).worksheets if nfc(w.title).startswith('Hoạt động – Target')), None)
    if ws is None:
        ERR.append(f'{fname}: không thấy sheet "Hoạt động – Target"')
        return None
    hdr = {txt(c.value): i for i, c in enumerate(ws[1]) if txt(c.value)}
    thieu = [h for h in ('Mã', 'Hoạt động', 'Mã Target', 'Target', 'Vai trò', 'Lý do', 'Yếu tố', 'Component', 'Trạng thái', 'Ý kiến người duyệt') if h not in hdr]
    if thieu:
        ERR.append(f'{fname} / {ws.title}: thiếu cột {thieu}')
        return None
    ten_yt, live = {e['code']: e['name'] for e in E}, {a['code']: a for a in A if a.get('trang_thai') != 'chuyen_sang_cong_cu'}
    out, seen = [], {}
    for row in ws.iter_rows(min_row=2):
        v = {h: txt(row[i].value) for h, i in hdr.items()}
        if not any(v.values()):
            continue
        at = f'{fname} / {ws.title} / dòng {row[0].row}'
        hd, dt, tg = v['Mã'], v['Mã Target'], TARGET.get(v['Mã Target'])
        n = len(ERR)
        if hd not in live:
            ERR.append(f'{at}: không có hoạt động đang dùng mã "{hd}"')
        if tg is None:
            ERR.append(f'{at}: không có Target mã "{dt}" trong danh mục')
        if v['Vai trò'] not in VAI_TRO:
            ERR.append(f'{at}: Vai trò "{v["Vai trò"]}" không hợp lệ; chỉ nhận {", ".join(VAI_TRO)}')
        if v['Trạng thái'] not in TT_MAP:
            ERR.append(f'{at}: Trạng thái "{v["Trạng thái"]}" không hợp lệ; chỉ nhận {", ".join(TT_MAP)}')
        if not v['Lý do']:
            ERR.append(f'{at}: thiếu Lý do')
        if (hd, dt) in seen:
            ERR.append(f'{at}: trùng cặp {hd} – {dt} với dòng {seen[hd, dt]}; một cặp chỉ có một vai trò')
        seen.setdefault((hd, dt), row[0].row)
        if len(ERR) > n:
            continue
        c = tg['component']
        dung = {'Hoạt động': live[hd]['name'], 'Target': tg['ten'], 'Yếu tố': f'{tg["yeu_to"]} {ten_yt[tg["yeu_to"]]}',
                'Component': f'{c} {COMPONENT[c]["ten"]}' if c else ''}
        for h, d in dung.items():
            if v[h] == nfc(d):
                continue
            if v[h]:
                ERR.append(f'{at}: cột "{h}" ghi "{v[h]}", danh mục là "{d or "(trống)"}" cho {hd if h == "Hoạt động" else dt}. Sai mã thì sửa mã; mã đúng thì sửa hoặc xóa trống ô này')
            else:
                WARN.append(f'{at}: cột "{h}" đang trống, điền "{d}"')
        red = [f for h, f in (('Mã Target', 'ma_target'), ('Vai trò', 'vai_tro'), ('Lý do', 'ly_do'))
               if (lambda c: c.fill and c.fill.fill_type == 'solid' and isinstance(c.fill.fgColor.rgb, str) and c.fill.fgColor.rgb.upper().endswith(RED_RGB))(row[hdr[h]])]
        if red and v['Trạng thái'] == 'đã duyệt':
            WARN.append(f'{at}: đã duyệt mà còn ô đỏ; duyệt xong thì bỏ màu đỏ')
        if v['Ý kiến người duyệt']:
            NOTE.append(f'{ws.title} {hd} – {dt}: {v["Ý kiến người duyệt"]}')
        out.append({'ma_hd': hd, 'ma_target': dt, 'vai_tro': VAI_TRO[v['Vai trò']], 'ly_do': v['Lý do'],
                    'trang_thai': TT_MAP[v['Trạng thái']], 'ai_suy_ra': sorted(red)})
    return out


def thay_danh_sach(table, new, key, loai):
    """Thay cả danh sách theo khóa cặp; báo từng dòng thêm, bớt, đổi."""
    old = DATA[table]
    a, b = {key(x): x for x in old}, {key(x): x for x in new}
    for k in a.keys() - b.keys():
        CHG.append(f'{table} {" – ".join(k)}: BỎ {loai} ({a[k]["vai_tro"]})')
    for k, x in b.items():
        if k not in a:
            CHG.append(f'{table} {" – ".join(k)}: {loai.upper()} MỚI ({x["vai_tro"]})')
        else:
            CHG.extend(f'{table} {" – ".join(k)}.{f}: {short(a[k].get(f))} → {short(x[f])}' for f in x if a[k].get(f) != x[f])
            if set(a[k]) - set(x):
                CHG.append(f'{table} {" – ".join(k)}: bỏ trường lạ {sorted(set(a[k]) - set(x))}')
    if old != new:
        if a == b:
            CHG.append(f'{table}: xếp lại thứ tự hoặc bỏ dòng trùng')
        DATA[table][:] = new
        DIRTY.add(table)


MAPPING = mapping_sheet()
if MAPPING is not None:
    thay_danh_sach(MAP_FILE, MAPPING, lambda x: (x['ma_hd'], x['ma_target']), 'liên kết')
    # Component của hoạt động: suy từ Target Primary, Supporting (không tính Suggested); lấy vai trò mạnh nhất
    comp = {}
    for x in MAPPING:
        c = TARGET[x['ma_target']]['component']
        if c and x['vai_tro'] != 'suggested' and comp.get((x['ma_hd'], c)) != 'primary':
            comp[x['ma_hd'], c] = x['vai_tro']
    thay_danh_sach(COMP_FILE, [{'ma_hd': h, 'component': c, 'vai_tro': r} for (h, c), r in sorted(comp.items())],
                   lambda x: (x['ma_hd'], x['component']), 'Component')

SIT = DATA['knowledge.tinh_huong_tam.v5.json']
rows, Ls = open_sheet('cau-truc-bang-03-hoat-dong.xlsx', 'Tình huống', 'Mã')
LK_SIT = Lookup('tình huống')
for x in rows:
    if txt(x.get('Mã')):
        LK_SIT.add(txt(x['Mã']), txt(x.get('Tình huống')))
sit_codes = {s['code'] for s in SIT}
sync('knowledge.tinh_huong_tam.v5.json', SIT, 'code', [x for x in rows if txt(x.get('Mã')) in sit_codes], Ls, {'Tình huống': T('ten')})

CD = DATA['knowledge.chu_de.v5.json']
rows, L = open_sheet('cau-truc-bang-03-hoat-dong.xlsx', 'Chủ đề', 'Mã')
fill_all()
sync('knowledge.chu_de.v5.json', CD, 'code', rows, L, {
    'Chủ đề': T('ten'), 'Yếu tố': REF('yeu_to', lambda: LK_E, lambda: L),
    'Phương pháp hợp': REF('phuong_phap', lambda: LK_M, lambda: L), 'Hoạt động': REF('hoat_dong', lambda: LK_ALIVE, lambda: L)})

# ================================================================ Bảng 4: bài luyện
B = DATA['knowledge.bai_luyen.v5.json']
rows, L = open_sheet('cau-truc-bang-04-phuong-phap.xlsx', 'Bài luyện', 'Mã')
CAP = {'Mầm non': 'MN', 'Tiểu học': 'TH', 'THCS': 'THCS', 'THPT': 'THPT'}


def bl_ten(v, r, row, col):
    s = txt(v)
    if same(r.get('ten_moi') or r.get('ten'), s):
        return []
    return [('ten_moi', s)] if (r.get('ten_moi') or r.get('ten')) else [('ten', s)]


def bl_cap(v, r, row, col):
    s = CAP.get(txt(v), txt(v))
    return [] if s == r.get('cap') else [('cap', s)]


def bl_goc(v, r, row, col):
    c = LK_E.code(txt(v), L, row, col)
    if c is None:
        return None
    return [] if (r.get('goc') or '').split(' ')[0] == c else [('goc', f'{c} {next(e["name"] for e in E if e["code"] == c)}')]


def bl_boi_canh(v, r, row, col):
    s = txt(v)
    if s.startswith('Tình huống: '):
        c = LK_SIT.code(s[len('Tình huống: '):], L, row, col)
        kind = 'tinh_huong'
    else:
        c = LK_A.code(s, L, row, col)
        kind = 'hoat_dong'
    if c is None:
        return None
    return [] if c == r.get('boi_canh') else [('boi_canh', c), ('loai_boi_canh', kind)]


sync('knowledge.bai_luyen.v5.json', B, 'bl', rows, L, {
    'Bài luyện': bl_ten, 'Cấp': bl_cap, 'Kỹ năng': T('ky_nang'), 'Yếu tố': bl_goc, 'Bối cảnh': bl_boi_canh,
    'Phương pháp': REF('mh', lambda: LK_M, lambda: L, many=False), 'Dụng cụ – kỹ thuật': REF('cong_cu', lambda: LK_T, lambda: L),
    'Mục tiêu': T('muc_tieu'), 'Lưu ý tuổi, an toàn': T('luu_y')})
comments(rows, L)

# ================================================================ Bảng 2
B2 = DATA['knowledge.moi_truong_chu_the.v2.json']
F2 = 'cau-truc-bang-02-moi-truong-chu-the.xlsx'
rows, L = open_sheet(F2, '02A', 'Mã')
sync('knowledge.moi_truong_chu_the.v2.json', B2['moi_truong'], 'ma', rows, L, {'Lớp': T('lop'), 'Thành phần': T('thanh_phan')})
comments(rows, L)
LK_MT = Lookup('lớp môi trường')
for m in B2['moi_truong']:
    LK_MT.add(m['ma'], m['lop'])
LK_ATM = Lookup('hoạt động, dụng cụ hay phương pháp')
for lk in (LK_ALIVE, LK_T, LK_M):
    for n, cs in lk.by_name.items():
        for c in cs:
            LK_ATM.add(c, n)
NGN = Lookup('nguồn')
for k, v in B2['nguon'].items():
    NGN.add(k, v)
for x in open_sheet(F2, 'Nguồn', 'Mã')[0]:  # nguồn mới thêm ở sheet "Nguồn" dùng được ngay ở 02B
    if txt(x.get('Mã')):
        NGN.add(txt(x.get('Mã')), txt(x.get('Nguồn')))

rows, L = open_sheet(F2, '02B', 'Mã')
sync('knowledge.moi_truong_chu_the.v2.json', B2['diem_kiem_tra'], 'ma', rows, L, {
    'Lớp': REF('mt', lambda: LK_MT, lambda: L, many=False), 'Điểm kiểm tra': T('diem'),
    'Yếu tố liên quan (Bảng 1)': REF('yeu_to', lambda: LK_E, lambda: L),
    'An toàn': lambda v, r, row, col: [('an_toan', txt(v).lower() == 'có')],
    'Cần ưu tiên': T('can_uu_tien'), 'Có thể tốt hơn': T('co_the_tot_hon'), 'Đang tốt': T('dang_tot'), 'Gợi ý điều chỉnh': T('goi_y'),
    'Hoạt động (Bảng 3)': REF('hoat_dong', lambda: LK_ATM, lambda: L), 'Dụng cụ – kỹ thuật': REF('dung_cu', lambda: LK_ATM, lambda: L),
    'Phương pháp (Bảng 4)': REF('phuong_phap', lambda: LK_ATM, lambda: L), 'Mã an toàn (AT)': T('ma_AT'),
    'Nguồn': REF('nguon', lambda: NGN, lambda: L), 'Cần nguồn / giới hạn nguồn': T('can_nguon'), 'Ghi chú': T('ghi_chu')})
comments(rows, L)

rows, L = open_sheet(F2, '02C', 'Mã')


def cau(v, r, row, col):
    s = txt(v)
    pairs = re.findall(r'Tránh: "(.*?)"\nNên: "(.*?)"(?=\n|$)', s, flags=re.S)
    head = s.split('Tránh: "')[0].strip()
    out = [('cau', [list(p) for p in pairs])]
    if head or r.get('cau_cho'):
        out.append(('cau_cho', head))
    return out


sync('knowledge.moi_truong_chu_the.v2.json', B2['chu_the'], 'ma', rows, L, {
    'Chủ thể': T('ten'), 'Thuộc lớp': LST('lop', ', '), 'Vai trò': T('vai_tro'),
    'Nguyên tắc khi tương tác': BUL('nguyen_tac'), 'Lỗi thường gặp (Pal gắn cờ)': BUL('loi'), 'Câu nên tránh → nên nói': cau,
    'Phương pháp ưu tiên': REF('phuong_phap', lambda: LK_ATM, lambda: L), 'Dụng cụ – kỹ thuật': REF('dung_cu', lambda: LK_ATM, lambda: L),
    'Hoạt động gắn': REF('hoat_dong', lambda: LK_ATM, lambda: L), 'Ghi chú': T('ghi_chu')})
comments(rows, L)

rows, L = open_sheet(F2, '02D', 'Câu hỏi')
occ = defaultdict(int)
for p in B2['tham_so']:
    occ[p['ma']] += 1
    p['__k'] = f"{p['ma']}#{occ[p['ma']]}"
occ.clear()


def kd(x):
    m = txt(x.get('Mã tham số'))
    if not m:
        return ''
    occ[m] += 1
    return f'{m}#{occ[m]}'


# Điều kiện máy đọc trên cột Bảng 3 (KD-03, 14/12/2026). Cú pháp:
#   nhóm || nhóm   (HOẶC);  trong nhóm: vế ; vế  (VÀ);  vế = "trường phép giá_trị", giá_trị "a|b" = một trong.
#   phép: = != >= <= > < chứa "không chứa". Trường danh sách (location, tod) so theo từng mục.
DK_OPS = ['không chứa', 'chứa', '>=', '<=', '!=', '=', '>', '<']
DK_FIELDS = {'location', 'space', 'cost_level', 'can_nguoi_choi_cung', 'supervision', 's_min', 's_max', 'khoi_lich',
             'participants', 'intensity', 'tod', 'loai_ngay', 'dung_man_hinh', 'coach', 'ma'}


def dk_parse(s):
    out = []
    for g in [x.strip() for x in (s or '').split('||') if x.strip()]:
        grp = []
        for c in [x.strip() for x in g.split(';') if x.strip()]:
            op = next((o for o in DK_OPS if f' {o} ' in f' {c} '), None)
            if not op:
                raise ValueError(f'vế "{c}" thiếu phép so sánh')
            f, v = [x.strip() for x in c.split(f' {op} ', 1)]
            if f not in DK_FIELDS:
                raise ValueError(f'trường "{f}" không có; chỉ nhận {", ".join(sorted(DK_FIELDS))}')
            grp.append((f, op, v.split('|')))
        out.append(grp)
    return out


def dk_val(a, f):
    if f == 'ma':
        return [a['code']]
    v = a.get(f)
    if f in ('location', 'tod'):
        return [x.strip() for x in (v or '').split(',') if x.strip()]
    return v


def dk_match(a, parsed):
    def one(f, op, vs):
        v = dk_val(a, f)
        if op in ('chứa', 'không chứa'):
            hit = any(x in (v or []) for x in vs)
            return hit if op == 'chứa' else not hit
        if isinstance(v, list):
            v = ', '.join(v)
        if op in ('=', '!='):
            hit = str(v).lower() in [x.lower() for x in vs] if v is not None else 'none' in [x.lower() for x in vs]
            return hit if op == '=' else not hit
        if v is None:
            return False
        n = float(vs[0])
        return {'>=': v >= n, '<=': v <= n, '>': v > n, '<': v < n}[op]
    return any(all(one(*c) for c in g) for g in parsed)


def dk_col(field):
    def f(v, r, row, col):
        s = txt(v)
        try:
            dk_parse(s)
        except ValueError as e:
            ERR.append(f'{where(L, row, col)}: {e}')
            return None
        return [(field, s or None)]
    return f


DK_COLS = {'Điều kiện khóa / dời (máy đọc)': 'dk_khoa', 'Điều kiện hạ ưu tiên (máy đọc)': 'dk_ha_uu_tien',
           'Điều kiện ưu tiên (máy đọc)': 'dk_uu_tien'}
sync('knowledge.moi_truong_chu_the.v2.json', B2['tham_so'], '__k', rows, L, {
    'Câu hỏi': T('nhom'), 'Giá trị': T('gia_tri'), 'Hành động': T('hanh_dong'), 'Luật': T('khoa'), 'Luật ưu tiên': T('uu_tien'),
    **{h: dk_col(f) for h, f in DK_COLS.items()}},
    key_of=kd, new_record=lambda k: {'ma': k.split('#')[0], '__k': k})
# Bộ đếm trong repo: số hoạt động bị khóa / dời, hạ ưu tiên, được ưu tiên (ngoại lệ AN_TOAN không bao giờ bị khóa)
LIVE_A = [a for a in DATA['knowledge.hoat_dong.v5.json'] if a.get('trang_thai') != 'chuyen_sang_cong_cu']
NGOAI_LE = set()
for p in B2['tham_so']:
    if p['ma'] == 'AN_TOAN' and p.get('dk_khoa'):
        NGOAI_LE = {a['code'] for a in LIVE_A if dk_match(a, dk_parse(p['dk_khoa']))}
AUTO2 = {'sheet': 'tự đếm từ điều kiện máy đọc'}
for p in B2['tham_so']:
    if p['ma'] == 'AN_TOAN' or not (p.get('dk_khoa') or p.get('dk_uu_tien') or p.get('dk_ha_uu_tien')):
        continue
    kh = [a for a in LIVE_A if p.get('dk_khoa') and dk_match(a, dk_parse(p['dk_khoa'])) and a['code'] not in NGOAI_LE]
    ha = [a for a in LIVE_A if p.get('dk_ha_uu_tien') and dk_match(a, dk_parse(p['dk_ha_uu_tien'])) and a['code'] not in NGOAI_LE]
    uu = [a for a in LIVE_A if p.get('dk_uu_tien') and dk_match(a, dk_parse(p['dk_uu_tien']))]
    for f, v in [('so_khoa', len(kh)), ('so_ha_uu_tien', len(ha)), ('so_uu', len(uu)), ('vi_du_khoa', [a['code'] for a in kh[:5]])]:
        apply('knowledge.moi_truong_chu_the.v2.json', p['__k'], p, f, v, AUTO2, '-', f)
for p in B2['tham_so']:
    p.pop('__k', None)
comments(rows, L)

rows, L = open_sheet(F2, 'Nguồn', 'Mã')
for x in rows:
    k, v = txt(x.get('Mã')), txt(x.get('Nguồn'))
    if k and not same(B2['nguon'].get(k), v):
        CHG.append(f'knowledge.moi_truong_chu_the.v2.json nguon.{k}: {short(B2["nguon"].get(k))} → {short(v)}')
        B2['nguon'][k] = v
        DIRTY.add('knowledge.moi_truong_chu_the.v2.json')

# ================================================================ Bảng ưu tiên kỹ năng
U = DATA['knowledge.uu_tien_ky_nang.v1.json']
FU = 'cau-truc-bang-uu-tien-ky-nang.xlsx'
rows, L = open_sheet(FU, 'Ưu tiên', 'Mã')
NHOM_INV = {v: k for k, v in U['nhom'].items()}
MUC_INV = {v: k for k, v in U['muc'].items()}
CAPS = ['MN', 'TH', 'THCS', 'THPT']
TT = {'Hiệu lực': 'hieu_luc', 'Hết hiệu lực': 'het_hieu_luc'}


def inv(field, table, label):
    def f(v, r, row, col):
        s = txt(v)
        if s in table.values():
            return [(field, s)]
        if s not in table:
            ERR.append(f'{where(L, row, col)}: {label} "{s}" không hợp lệ; chọn một trong {list(table)}')
            return None
        return [(field, table[s])]
    return f


def ut_yeu_to(v, r, row, col):
    s = txt(v)
    main, _, kem = s.partition(' · đi kèm: ')
    return [('yeu_to', codes_in(main)), ('yeu_to_kem', [x.strip() for x in kem.split(',') if x.strip()])]


def muc_cap(cap):
    def f(v, r, row, col):
        s = txt(v)
        code = MUC_INV.get(s, s if s in U['muc'] else None)
        if code is None:
            ERR.append(f'{where(L, row, col)}: mức "{s}" không hợp lệ; chọn một trong {list(MUC_INV)}')
            return None
        return [('muc_theo_cap', {**r.get('muc_theo_cap', {}), cap: code})]
    return f


def dot_cap(cap):
    def f(v, r, row, col):
        s = txt(v)
        d = dict(r.get('dot_giao_trinh', {}))
        if s:
            d[cap] = s
        else:
            d.pop(cap, None)
        return [('dot_giao_trinh', d)]
    return f


ut_map = {'Nhóm': inv('nhom', NHOM_INV, 'nhóm'), 'Kỹ năng': T('ten'), 'Yếu tố (Bảng 1)': ut_yeu_to}
for c in CAPS:
    ut_map[f'Mức {c}'] = muc_cap(c)
    ut_map[f'Đợt giáo trình {c}'] = dot_cap(c)
ut_map.update({'Dữ liệu đã có': T('du_lieu_co'), 'Tiêu chí đạt': T('tieu_chi_dat'), 'Cách rèn': T('cach_ren'), 'Ghi chú': T('ghi_chu'),
               'Hiệu lực từ': T('hieu_luc_tu'), 'Xem lại': T('xem_lai'), 'Trạng thái': inv('trang_thai', TT, 'trạng thái')})
for u in U['ut']:
    u['__k'] = f"{u['ma_UT']}#v{u.get('phien_ban', 1)}"
sync('knowledge.uu_tien_ky_nang.v1.json', U['ut'], '__k', rows, L, ut_map,
     key_of=lambda x: f"{txt(x.get('Mã'))}#v{txt(x.get('Phiên bản')) or 1}" if txt(x.get('Mã')) else '',
     new_record=lambda k: {'ma_UT': k.split('#')[0], 'phien_ban': int(k.split('#v')[1]), '__k': k, 'yeu_to_kem': [],
                           'muc_theo_cap': {}, 'dot_giao_trinh': {}, 'bo_sung_cho_duyet': False})
for u in U['ut']:
    u.pop('__k', None)

rows, L = open_sheet(FU, 'Nâng mức', 'Mã')
sync('knowledge.uu_tien_ky_nang.v1.json', U['utn'], 'ma_UTN', rows, L, {
    'Chuyên đề': lambda v, r, row, col: [('chuyen_de', (re.search(r'CDE-\d+', txt(v)) or [txt(v)])[0])],
    'Mục trong chuyên đề': T('nguon'), 'Kỹ năng (mã UT)': lambda v, r, row, col: [('ma_UT', txt(v).split(' ')[0])],
    'Nâng lên': lambda v, r, row, col: [('nang_len', MUC_INV.get(txt(v), txt(v)))], 'Từ cấp': T('tu_cap'), 'Lý do': T('ly_do')})
rows, L = open_sheet(FU, 'Quy tắc Pal', 'Mã')
sync('knowledge.uu_tien_ky_nang.v1.json', U['quy_tac'], 'ma', rows, L, {'Quy tắc': T('noi_dung')})

# kiểm độ phủ UT-R08: mỗi yếu tố thuộc ít nhất một dòng UT còn hiệu lực, chỉ một nhóm
grp = defaultdict(set)
for u in U['ut']:
    if u.get('trang_thai', 'hieu_luc') == 'hieu_luc':
        for c in u['yeu_to']:
            grp[c].add(u['nhom'])
for e in E:
    if e['code'] not in grp:
        ERR.append(f'UT-R08: yếu tố {e["code"]} chưa thuộc dòng UT nào còn hiệu lực')
    elif len(grp[e['code']]) > 1:
        ERR.append(f'UT-R08: yếu tố {e["code"]} nằm ở nhiều nhóm {sorted(grp[e["code"]])}')

# ================================================================ Chuyên đề du học
C = DATA['knowledge.chuyen_de_du_hoc.v1.json']
FC = 'chuyen-de-01-du-hoc.xlsx'
rows, L = open_sheet(FC, 'Chuyên đề', 'Trường')
KV = {'Tên': ('ten', txt), 'Câu hỏi phụ huynh': ('cau_hoi', lambda v: split(v, '\n')), 'Tuổi': ('tuoi', txt), 'Luồng': ('luong', txt),
      'Nhóm bản đồ': ('nhom_ban_do', lambda v: split(v, ', ')), 'Yếu tố': ('yeu_to', codes_in), 'Hạn rà soát': ('han_ra_soat', txt)}
for x in rows:
    k = txt(x.get('Trường'))
    if k in KV:
        f, p = KV[k]
        apply('knowledge.chuyen_de_du_hoc.v1.json', 'CDE', C['chuyen_de'], f, p(x.get('Giá trị')), L, x['__row'], 'Giá trị')
rows, L = open_sheet(FC, 'Lựa chọn', 'Mã')
sync('knowledge.chuyen_de_du_hoc.v1.json', C['lua_chon'], 'ma', rows, L, {
    'Loại': T('loai'), 'Lựa chọn': T('ten'), 'Bản chất': T('ban_chat'), 'Được': T('uu'), 'Mất, rủi ro': T('nhuoc'), 'Hợp với': T('hop_voi'),
    'Điều kiện cần': T('dieu_kien'), 'Dữ kiện có hạn / cần kiểm': LST('du_kien_co_han')})


def muc_tieu(v, r, row, col):
    out = []
    for line in split(v, '\n'):
        m = re.match(r'^[•\-]\s*(.+?):\s*(.+)\s*\[(.+?)\]\s*$', line)
        if not m:
            ERR.append(f'{where(L, row, col)}: dòng mục tiêu phải dạng "• Trụ cột: mục tiêu [đo được|quan sát]": "{line}"')
            return None
        out.append([m.group(1).strip(), m.group(2).strip(), m.group(3).strip()])
    return [('muc_tieu', out)]


rows, L = open_sheet(FC, 'Mốc', 'Mã')
sync('knowledge.chuyen_de_du_hoc.v1.json', C['moc'], 'ma', rows, L, {
    'Chặng': T('chang'), 'Việc cần làm': T('viec'), 'Mục tiêu theo trụ cột': muc_tieu,
    'Hoạt động, bài luyện': lambda v, r, row, col: [('hoat_dong', codes_in(v))], 'Quyết định ở mốc này': T('quyet_dinh')})
rows, L = open_sheet(FC, 'Kỹ năng cần rèn', 'Mã')
sync('knowledge.chuyen_de_du_hoc.v1.json', C['khoang_cach_hoc'], 'ma', rows, L, {
    'Khác biệt cách học': T('ten'), 'Ở đại học nước ngoài': T('khac_biet'), 'Yếu tố (Bảng 1)': lambda v, r, row, col: [('yeu_to', codes_in(v))],
    'Rèn từ sớm theo cấp': T('ren_som'),
    'Hoạt động, bài luyện, dụng cụ, phương pháp': lambda v, r, row, col: [('hoat_dong', codes_in(v))]})
rows, L = open_sheet(FC, 'Bảng 05', 'Mã')
sync('knowledge.chuyen_de_du_hoc.v1.json', C['bang05'], 'ma', rows, L, {
    'Bước': T('ten'), 'Thời điểm': T('thoi_diem'), 'Nội dung': T('noi_dung'), 'Phạm vi': T('pham_vi'), 'Nguồn': T('nguon'),
    'Hiệu lực từ': T('valid_from'), 'Rà soát': T('review_due'), 'Trạng thái': T('trang_thai')})


def whole(field, sheet, first, ncol, single=False):
    rows, L = open_sheet(FC, sheet, first)
    new = [txt(list(x.values())[1]) if single else [txt(v) for v in list(x.values())[:ncol]] for x in rows if txt(list(x.values())[0])]
    old = C[field]
    if not same(old, new):
        C[field] = new
        DIRTY.add('knowledge.chuyen_de_du_hoc.v1.json')
        CHG.append(f'knowledge.chuyen_de_du_hoc.v1.json {field}: thay cả danh sách ({len(old)} → {len(new)} dòng, sheet "{L.get("sheet")}")')


whole('hoat_dong_de_xuat', 'Hoạt động đề xuất', 'Mã đề xuất', 4)
whole('can_kiem', 'Cần kiểm', 'Dữ kiện trong cẩm nang', 3)
whole('quy_tac_pal', 'Quy tắc Pal', '#', 2, single=True)
whole('nguon', 'Nguồn', 'Mã', 4)

# ================================================================ Bảng CLB (loại câu lạc bộ, lớp, trung tâm)
CL = DATA['knowledge.clb.v1.json']
rows, L = open_sheet('cau-truc-bang-clb.xlsx', 'CLB', 'Mã')
HINH_THUC = {'dinh_ky', 'he', 'he_ban_tru', 'noi_tru'}


def hd_list(v, r, row, col):
    codes = codes_in(v)
    bad = [c for c in codes if c not in {a['code'] for a in A}]
    if bad:
        ERR.append(f'{where(L, row, col)}: không có hoạt động mã {bad}')
        return None
    return [('hoat_dong', codes)]


sync('knowledge.clb.v1.json', CL, 'code', rows, L, {
    'Tên': T('ten'), 'Hoạt động': hd_list, 'Nơi tổ chức': LST('noi_to_chuc'), 'Hình thức': CODES('hinh_thuc', HINH_THUC, 1),
    'Tuổi từ': INT('tuoi_tu'), 'Tuổi đến': INT('tuoi_den'), 'Thời gian mẫu': T('thoi_gian_mau'), 'Chi phí tham khảo': T('chi_phi_tham_khao'),
    'Cần đưa đón': BOOL('can_dua_don'), 'Là nơi trông trẻ': BOOL('la_noi_trong_tre'),
    'Cần kiểm tra': lambda v, r, row, col: [('can_kiem_tra', split(v, '\n'))], 'Lưu ý pháp lý': T('luu_y_phap_ly'),
    'Nguồn': LST('nguon', ', ')},
    new_record=lambda k: {'code': k, 'trang_thai': 'nhap', 'ai_suy_ra': []})
red_cells('knowledge.clb.v1.json', 'cau-truc-bang-clb.xlsx', 'CLB', 'Mã', {
    'Tên': 'ten', 'Hoạt động': 'hoat_dong', 'Nơi tổ chức': 'noi_to_chuc', 'Hình thức': 'hinh_thuc', 'Tuổi từ': 'tuoi_tu',
    'Tuổi đến': 'tuoi_den', 'Thời gian mẫu': 'thoi_gian_mau', 'Chi phí tham khảo': 'chi_phi_tham_khao', 'Cần đưa đón': 'can_dua_don',
    'Là nơi trông trẻ': 'la_noi_trong_tre', 'Cần kiểm tra': 'can_kiem_tra', 'Lưu ý pháp lý': 'luu_y_phap_ly', 'Nguồn': 'nguon'})

# ================================================================ Mục tiêu luồng 3 (mốc kỹ năng theo cấp học, D-90)
def targets_sheet():
    fname = 'cau-truc-muc-tieu-luong-3.xlsx'
    wb = load_workbook(os.path.join(XL, fname))
    ws = next((s for s in wb.worksheets if nfc(s.title).startswith('Mốc')), None)
    if ws is None:
        ERR.append(f'{fname}: không thấy sheet "Mốc"')
        return
    hdr, new = None, []
    for row in ws.iter_rows():
        vals = [txt(c.value) for c in row]
        if hdr is None:
            if vals and vals[0] == 'Nhóm':
                hdr = vals
            continue
        if not any(vals):
            continue
        if len(vals) < 14 or not vals[1].startswith('UT-'):
            ERR.append(f'{fname} / {ws.title} / dòng {row[0].row}: cột "Mã UT" phải là mã UT-')
            continue
        red = [hdr[j] for j, c in enumerate(row[:14]) if c.fill and c.fill.fill_type == 'solid'
               and isinstance(c.fill.fgColor.rgb, str) and c.fill.fgColor.rgb.upper().endswith(RED_RGB)]
        new.append(vals[:14] + [red])
    old = DATA['knowledge.muc_tieu_luong_3.v3.json']
    norm = lambda rows: [[x if i == 14 else (x or '') for i, x in enumerate(r + [[]] * (15 - len(r)))] for r in rows]
    if norm(old) != norm(new):
        for i in range(max(len(old), len(new))):
            a = norm(old)[i] if i < len(old) else None
            b = norm(new)[i] if i < len(new) else None
            if a != b:
                CHG.append(f'knowledge.muc_tieu_luong_3.v3.json dòng {i + 1}: {short(a)} → {short(b)}')
        DATA['knowledge.muc_tieu_luong_3.v3.json'][:] = new
        DIRTY.add('knowledge.muc_tieu_luong_3.v3.json')


targets_sheet()

# ================================================================ Biến thể, giai đoạn, cấp tương đồng, nét con thích (KD-08; HO-02, 03, 04, 05, 09, 20)
FB = 'cau-truc-bang-bien-the-giai-doan.xlsx'
BT, GD, CT, NC = (DATA[n] for n in ('knowledge.bien_the_hoat_dong.v1.json', 'knowledge.giai_doan_bien_the.v1.json', 'knowledge.cap_tuong_dong.v1.json', 'knowledge.net_con_thich.v1.json'))
HD_LIVE = {a['code'] for a in A if a.get('trang_thai') != 'chuyen_sang_cong_cu'}
PARTI, CANCUNG = {'mot_minh', 'hai_nguoi', 'nhom'}, {'khong', 'nguoi_lon', 'ai_cung_duoc'}
GIAMSAT = {'khong_can', 'nguoi_lon_gan', 'nguoi_lon_kem_sat', 'huan_luyen_vien'}
DIADIEM = {'o_nha', 'trong_nha', 'ngoai_troi', 'noi_cong_cong', 'co_so_chuyen'}
CHU_KY = {'buoi': 'buổi', 'tuan': 'tuần', 'thang': 'tháng', 'khoa': 'khóa'}


def OPT(fn):
    """Ô trống = giống hoạt động gốc (None)."""
    def f(v, r, row, col):
        return [(fn.__field__, None)] if not txt(v) else fn(v, r, row, col)
    return f


def opt_enum(field, labels):
    g = ENUM(field, labels); g.__field__ = field
    return OPT(g)


def opt_bool(field):
    g = BOOL(field); g.__field__ = field
    return OPT(g)


def opt_set(field, allowed, many=False):
    def f(v, r, row, col):
        xs = split(v, ', ')
        bad = [x for x in xs if x not in allowed]
        if bad or (xs and not many and len(xs) > 1):
            ERR.append(f'{where(L, row, col)}: giá trị {bad or xs} không hợp lệ; chỉ nhận {", ".join(sorted(allowed))}')
            return None
        return [(field, ', '.join(xs) or None)]
    return f


def ref_in(field, allowed, label, many=False):
    def f(v, r, row, col):
        xs = split(v, ', ')
        bad = [x for x in xs if x not in allowed()]
        if bad:
            ERR.append(f'{where(L, row, col)}: không có {label} {bad}')
            return None
        return [(field, xs if many else (xs[0] if xs else None))]
    return f


def opt_codes(field, allowed, hi=99):
    """Ô trống = lấy của gốc (None); "không" = danh sách rỗng."""
    def f(v, r, row, col):
        s = txt(v)
        if not s:
            return [(field, None)]
        if s == 'không':
            return [(field, [])]
        return CODES(field, allowed, 1, hi)(v, r, row, col)
    return f


def opt_tod(v, r, row, col):
    return [('tod', None)] if not txt(v) else khung_gio(v, r, row, col)


rows, L = open_sheet(FB, 'Biến thể', 'Mã')
BT_MAP = {'Hoạt động gốc': 'ma_hd', 'Tên biến thể': 'ten', 'Mặc định': 'mac_dinh', 'Mô tả': 'mo_ta', 'Người tham gia': 'participants',
          'Cần người chơi cùng': 'can_nguoi_choi_cung', 'Giám sát': 'supervision', 'Có huấn luyện viên': 'coach', 'Khối lịch': 'khoi_lich',
          'Địa điểm': 'location', 'Phút ít nhất': 's_min', 'Phút nhiều nhất': 's_max', 'Rèn luyện %': 'hon_hop_ren_luyen',
          'Giải trí %': 'hon_hop_giai_tri', 'Nghỉ %': 'hon_hop_nghi', 'Dùng màn hình': 'dung_man_hinh', 'Mang theo được': 'mang_theo_duoc',
          'Tuổi phù hợp từ': 'tuoi_tu', 'Tuổi phù hợp đến': 'tuoi_den', 'Thử có điều kiện từ': 'thu_co_dieu_kien_tu', 'Điều kiện thử': 'dieu_kien_thu',
          'Điều kiện an toàn': 'dieu_kien_an_toan', 'Làm chung anh chị em': 'lam_chung_anh_chi_em', 'Chênh tuổi tối đa (năm)': 'chenh_tuoi_toi_da',
          'Giao vai theo tuổi': 'giao_vai', 'Một người lớn trông hai con': 'mot_nguoi_lon_hai_con', 'Nguồn': 'nguon',
          'Loại tải': 'loai_tai', 'Có cảm xúc mạnh': 'cam_xuc', 'Cường độ': 'intensity', 'Vận động nhẹ': 'van_dong_nhe',
          'Buổi/tuần ít nhất': 'w_min', 'Buổi/tuần nhiều nhất': 'w_max', 'Phút tắm sau': 'phut_tam_sau', 'Nét': 'net',
          'Nét chính': 'net_chinh', 'Là nếp hằng ngày': 'la_nep', 'Phương án ngày mưa': 'phuong_an_mua', 'Khung giờ': 'tod',
          'Loại ngày': 'loai_ngay', 'Mốc tìm hiểu (buổi)': 'moc_tim_hieu'}
sync('knowledge.bien_the_hoat_dong.v1.json', BT, 'ma', rows, L, {
    'Hoạt động gốc': ref_in('ma_hd', lambda: HD_LIVE, 'hoạt động'), 'Tên biến thể': T('ten'), 'Mặc định': BOOL('mac_dinh'),
    'Mô tả': T('mo_ta'), 'Người tham gia': opt_set('participants', PARTI), 'Cần người chơi cùng': opt_set('can_nguoi_choi_cung', CANCUNG),
    'Giám sát': opt_set('supervision', GIAMSAT), 'Có huấn luyện viên': opt_bool('coach'), 'Khối lịch': opt_enum('khoi_lich', KHOI_LICH),
    'Địa điểm': opt_set('location', DIADIEM, many=True), 'Phút ít nhất': INT('s_min'), 'Phút nhiều nhất': INT('s_max'),
    'Rèn luyện %': INT('hon_hop_ren_luyen'), 'Giải trí %': INT('hon_hop_giai_tri'), 'Nghỉ %': INT('hon_hop_nghi'),
    'Dùng màn hình': opt_enum('dung_man_hinh', MAN_HINH), 'Mang theo được': opt_bool('mang_theo_duoc'),
    'Tuổi phù hợp từ': INT('tuoi_tu'), 'Tuổi phù hợp đến': INT('tuoi_den'), 'Thử có điều kiện từ': INT('thu_co_dieu_kien_tu'),
    'Điều kiện thử': T('dieu_kien_thu'), 'Điều kiện an toàn': T('dieu_kien_an_toan'),
    'Làm chung anh chị em': opt_enum('lam_chung_anh_chi_em', LAM_CHUNG), 'Chênh tuổi tối đa (năm)': INT('chenh_tuoi_toi_da'),
    'Giao vai theo tuổi': T('giao_vai'), 'Một người lớn trông hai con': T('mot_nguoi_lon_hai_con'), 'Nguồn': T('nguon'),
    'Loại tải': opt_enum('loai_tai', LOAI_TAI), 'Có cảm xúc mạnh': opt_bool('cam_xuc'),
    'Cường độ': opt_set('intensity', {'nhe', 'vua', 'manh'}), 'Vận động nhẹ': opt_bool('van_dong_nhe'),
    'Buổi/tuần ít nhất': INT('w_min'), 'Buổi/tuần nhiều nhất': INT('w_max'), 'Phút tắm sau': INT('phut_tam_sau'),
    'Nét': opt_codes('net', NET_MOI), 'Nét chính': opt_codes('net_chinh', NET_MOI | NET_SUY, 2),
    'Là nếp hằng ngày': opt_bool('la_nep'), 'Phương án ngày mưa': ref_in('phuong_an_mua', lambda: HD_LIVE, 'hoạt động'),
    'Khung giờ': opt_tod, 'Loại ngày': opt_enum('loai_ngay', LOAI_NGAY), 'Mốc tìm hiểu (buổi)': INT('moc_tim_hieu')},
    new_record=lambda k: {'ma': k, 'trang_thai': 'nhap', 'ai_suy_ra': []})
red_cells('knowledge.bien_the_hoat_dong.v1.json', FB, 'Biến thể', 'Mã', {k: v for k, v in BT_MAP.items() if v != 'ma_hd'})
AGE = {a['code']: a for a in A}
for b in BT:
    a, k = AGE.get(b.get('ma_hd')) or {}, b['ma']
    if not k.startswith(f'{b.get("ma_hd")}:'):
        ERR.append(f'knowledge.bien_the_hoat_dong.v1.json {k}: mã biến thể phải bắt đầu bằng "{b.get("ma_hd")}:"')
    if b.get('thu_co_dieu_kien_tu') is not None and (b.get('thu_co_dieu_kien_tu') >= (b.get('tuoi_tu') or a.get('age_min') or 99) or not b.get('dieu_kien_thu')):
        ERR.append(f'knowledge.bien_the_hoat_dong.v1.json {k}: "Thử có điều kiện từ" phải nhỏ hơn tuổi phù hợp và có ghi điều kiện thử')
    hh = [b.get(x) for x in ('hon_hop_ren_luyen', 'hon_hop_giai_tri', 'hon_hop_nghi')]
    if any(x is not None for x in hh) and (None in hh or sum(hh) != 100):
        ERR.append(f'knowledge.bien_the_hoat_dong.v1.json {k}: hỗn hợp phải đủ ba số, tổng 100 (đang là {hh})')
    coach = b['coach'] if b.get('coach') is not None else a.get('coach')
    if coach and (b.get('khoi_lich') or a.get('khoi_lich')) != 'hoc_them':
        WARN.append(f'knowledge.bien_the_hoat_dong.v1.json {k}: có huấn luyện viên nhưng khối lịch không phải Học thêm (quy tắc E6)')
for hd in sorted({b.get('ma_hd') for b in BT}):
    n = sum(1 for b in BT if b.get('ma_hd') == hd and b.get('mac_dinh'))
    if n != 1:
        ERR.append(f'knowledge.bien_the_hoat_dong.v1.json {hd}: cần đúng một biến thể "Mặc định = có" (đang có {n})')


def eff(b, f):
    """Giá trị đã ghép: biến thể → hoạt động gốc."""
    return b[f] if b.get(f) is not None else (AGE.get(b.get('ma_hd')) or {}).get(f)


GD_BY = {}
for g in GD:
    GD_BY.setdefault(g.get('ma_bien_the'), []).append(g)
for b in BT:  # KA-03: cảnh báo, không chặn
    k = b['ma']
    if (eff(b, 'hon_hop_ren_luyen') or 0) >= 60 and eff(b, 'loai_tai') == 'nhe':
        WARN.append(f'knowledge.bien_the_hoat_dong.v1.json {k}: rèn luyện ≥ 60% mà loại tải là nhẹ')
    if b.get('coach') and b.get('cam_xuc') is None:
        WARN.append(f'knowledge.bien_the_hoat_dong.v1.json {k}: có huấn luyện viên mà ô "Có cảm xúc mạnh" để trống')
    if b.get('participants') == 'mot_minh' and b.get('net') is None and 'doi_khang' in (eff(b, 'net') or []):
        WARN.append(f'knowledge.bien_the_hoat_dong.v1.json {k}: một mình mà nét (lấy từ gốc) còn đối kháng')
    for g in GD_BY.get(k, []):
        lo, hi = eff(b, 'w_min'), eff(b, 'w_max')
        if None not in (lo, hi, g.get('nhip_mac_dinh')) and not lo <= g['nhip_mac_dinh'] <= hi:
            WARN.append(f'knowledge.giai_doan_bien_the.v1.json {g["ma"]}: nhịp {g["nhip_mac_dinh"]} buổi/tuần nằm ngoài {lo}–{hi} của biến thể')
# KA-04: tuổi theo biến thể, tự tính vào hoạt động (giữ nguyên age_min, age_max)
AUTO = {'sheet': 'tự tính từ sheet Biến thể'}
for a in A:
    vs = [b for b in BT if b.get('ma_hd') == a['code']]
    if not vs:
        continue
    lo = [b['thu_co_dieu_kien_tu'] if b.get('thu_co_dieu_kien_tu') is not None else eff(b, 'tuoi_tu') if b.get('tuoi_tu') is not None else a.get('age_min') for b in vs]
    hi = [b['tuoi_den'] if b.get('tuoi_den') is not None else a.get('age_max') for b in vs]
    apply('knowledge.hoat_dong.v5.json', a['code'], a, 'tuoi_nho_nhat_bien_the', min(lo), AUTO, '-', 'Tuổi phù hợp từ / Thử có điều kiện từ')
    apply('knowledge.hoat_dong.v5.json', a['code'], a, 'tuoi_lon_nhat_bien_the', None if None in hi else max(hi), AUTO, '-', 'Tuổi phù hợp đến')

rows, L = open_sheet(FB, 'Giai đoạn', 'Mã')
GD_MAP = {'Biến thể': 'ma_bien_the', 'Thứ tự': 'thu_tu', 'Tên giai đoạn': 'ten', 'Mục tiêu': 'muc_tieu', 'Cách nhận biết xong': 'cach_nhan_biet_xong',
          'Nhịp (buổi/tuần)': 'nhip_mac_dinh', 'Thời lượng dự kiến (tuần)': 'thoi_luong_du_kien', 'Phút buổi tiểu học': 'phut_th',
          'Phút buổi THCS': 'phut_thcs', 'Phút buổi THPT': 'phut_thpt', 'Chuẩn bị (phút)': 'thoi_gian_chuan_bi', 'Dọn dẹp (phút)': 'thoi_gian_don_dep',
          'Chu kỳ thay đổi': 'chu_ky_thay_doi', 'Giai đoạn tiếp': 'giai_doan_tiep', 'Nguồn': 'nguon'}


def phut(field):
    def f(v, r, row, col):
        s = txt(v).replace('-', '–')
        if s and not re.fullmatch(r'\d+–\d+–\d+', s):
            ERR.append(f'{where(L, row, col)}: ghi dạng "ít nhất–thường–nhiều nhất", ví dụ 20–30–45')
            return None
        return [(field, s or None)]
    return f


sync('knowledge.giai_doan_bien_the.v1.json', GD, 'ma', rows, L, {
    'Biến thể': ref_in('ma_bien_the', lambda: {b['ma'] for b in BT}, 'biến thể'), 'Thứ tự': INT('thu_tu'), 'Tên giai đoạn': T('ten'),
    'Mục tiêu': T('muc_tieu'), 'Cách nhận biết xong': T('cach_nhan_biet_xong'), 'Nhịp (buổi/tuần)': INT('nhip_mac_dinh'),
    'Thời lượng dự kiến (tuần)': INT('thoi_luong_du_kien'), 'Phút buổi tiểu học': phut('phut_th'), 'Phút buổi THCS': phut('phut_thcs'),
    'Phút buổi THPT': phut('phut_thpt'), 'Chuẩn bị (phút)': INT('thoi_gian_chuan_bi'), 'Dọn dẹp (phút)': INT('thoi_gian_don_dep'),
    'Chu kỳ thay đổi': ENUM('chu_ky_thay_doi', CHU_KY),
    'Giai đoạn tiếp': ref_in('giai_doan_tiep', lambda: {g['ma'] for g in GD}, 'giai đoạn'), 'Nguồn': T('nguon')},
    new_record=lambda k: {'ma': k, 'trang_thai': 'nhap', 'ai_suy_ra': []})
red_cells('knowledge.giai_doan_bien_the.v1.json', FB, 'Giai đoạn', 'Mã', {k: v for k, v in GD_MAP.items() if v != 'ma_bien_the'})
for g in GD:
    if not g['ma'].startswith(f'{g.get("ma_bien_the")}#'):
        ERR.append(f'knowledge.giai_doan_bien_the.v1.json {g["ma"]}: mã giai đoạn phải bắt đầu bằng "{g.get("ma_bien_the")}#"')
    if not g.get('cach_nhan_biet_xong'):
        ERR.append(f'knowledge.giai_doan_bien_the.v1.json {g["ma"]}: thiếu "Cách nhận biết xong" (D-90)')

rows, L = open_sheet(FB, 'Cấp tương đồng', 'Mã')
CT_MAP = {'Cấp': 'cap', 'Tên': 'ten', 'Định nghĩa': 'dinh_nghia', 'Luật (máy đọc)': 'luat', 'Câu mẫu Pal': 'cau_mau'}
sync('knowledge.cap_tuong_dong.v1.json', CT, 'ma', rows, L, {
    'Cấp': INT('cap'), 'Tên': T('ten'), 'Định nghĩa': T('dinh_nghia'), 'Luật (máy đọc)': T('luat'), 'Câu mẫu Pal': T('cau_mau')},
    new_record=lambda k: {'ma': k, 'trang_thai': 'nhap', 'ai_suy_ra': []})
red_cells('knowledge.cap_tuong_dong.v1.json', FB, 'Cấp tương đồng', 'Mã', CT_MAP)

rows, L = open_sheet(FB, 'Nét con thích', 'Mã')
NC_MAP = {'Thứ tự': 'thu_tu', 'Nút cho bố mẹ': 'cau_bo_me', 'Nút cho con': 'cau_con', 'Nét': 'net', 'Biến thể gợi ý': 'bien_the',
          'Người cùng chơi': 'nguoi_cung_choi'}
NGUOI_CUNG = {'bo_me', 'anh_chi_em', 'ban', 'mot_minh'}
sync('knowledge.net_con_thich.v1.json', NC, 'ma', rows, L, {
    'Hoạt động': ref_in('ma_hd', lambda: HD_LIVE, 'hoạt động'), 'Thứ tự': INT('thu_tu'), 'Nút cho bố mẹ': T('cau_bo_me'),
    'Nút cho con': T('cau_con'), 'Nét': lambda v, r, row, col: [('net', [])] if txt(v) in ('', 'không') else CODES('net', NET_MOI | NET_SUY, 1, 3)(v, r, row, col),
    'Người cùng chơi': opt_set('nguoi_cung_choi', NGUOI_CUNG),
    'Biến thể gợi ý': ref_in('bien_the', lambda: {b['ma'] for b in BT}, 'biến thể')},
    new_record=lambda k: {'ma': k, 'trang_thai': 'nhap', 'ai_suy_ra': []})
red_cells('knowledge.net_con_thich.v1.json', FB, 'Nét con thích', 'Mã', NC_MAP)
for x in NC:  # QD-42: mỗi nút có nét hoặc người cùng chơi
    if not x.get('net') and not x.get('nguoi_cung_choi'):
        ERR.append(f'knowledge.net_con_thich.v1.json {x["ma"]}: cần ít nhất Nét hoặc Người cùng chơi')
for b in BT:  # QD-41 mốc tìm hiểu; QD-43 nếp hằng ngày
    k, m = b['ma'], b.get('moc_tim_hieu')
    if m is None or not 2 <= m <= 6:
        ERR.append(f'knowledge.bien_the_hoat_dong.v1.json {k}: "Mốc tìm hiểu (buổi)" phải từ 2 đến 6')
    g1 = next((g for g in GD if g.get('ma') == f'{k}#1'), None)
    if m and g1 and g1.get('nhip_mac_dinh') and g1.get('thoi_luong_du_kien') and m >= g1['nhip_mac_dinh'] * g1['thoi_luong_du_kien']:
        ERR.append(f'knowledge.bien_the_hoat_dong.v1.json {k}: mốc tìm hiểu {m} phải nhỏ hơn tổng số buổi của giai đoạn 1 ({g1["nhip_mac_dinh"]} × {g1["thoi_luong_du_kien"]})')
    if (eff(b, 's_max') or 99) <= 15 and (eff(b, 'w_min') or 0) >= 3 and b.get('la_nep') is None:
        WARN.append(f'knowledge.bien_the_hoat_dong.v1.json {k}: ngắn và lặp nhiều lần mỗi tuần, có phải nếp hằng ngày không (ô "Là nếp hằng ngày" trống)')
    # KA-08: tổng một buổi = s_min + chuẩn bị + dọn dẹp + tắm (dọn dẹp không gồm tắm; chưa tính đi lại).
    # Biến thể không phải học thêm mà tổng > 90 phút thì chỉ xếp cuối tuần.
    # Biến thể chưa có giai đoạn: tính chuẩn bị, dọn dẹp = 0.
    for g in GD_BY.get(k, []) or [{'ma': k}]:
        tong = (eff(b, 's_min') or 0) + (g.get('thoi_gian_chuan_bi') or 0) + (g.get('thoi_gian_don_dep') or 0) + (eff(b, 'phut_tam_sau') or 0)
        if tong > 90 and eff(b, 'khoi_lich') != 'hoc_them' and eff(b, 'loai_ngay') != 'cuoi_tuan':
            ERR.append(f'{"knowledge.giai_doan_bien_the.v1.json" if "#" in g["ma"] else "knowledge.bien_the_hoat_dong.v1.json"} {g["ma"]}: tổng một buổi {tong} phút > 90 mà loại ngày không phải cuối tuần (KA-08)')

# Hoạt động: tần suất và chỗ cần không được trống (thuật toán cần để xếp lịch, xét dải môi trường)
for a in LIVE_A:
    if a.get('w_min') is None and a.get('per_month_min') is None:
        ERR.append(f'knowledge.hoat_dong.v5.json {a["code"]}: thiếu tần suất (buổi mỗi tuần hoặc buổi mỗi tháng)')
    for lo, hi in (('w_min', 'w_max'), ('per_month_min', 'per_month_max'), ('s_min', 's_max')):
        if (a.get(lo) is None) != (a.get(hi) is None):
            ERR.append(f'knowledge.hoat_dong.v5.json {a["code"]}: có {lo if a.get(lo) is not None else hi} mà thiếu {hi if a.get(lo) is not None else lo}')
    if a.get('space') is None:
        ERR.append(f'knowledge.hoat_dong.v5.json {a["code"]}: "Chỗ cần (m²)" trống (0 = không làm trong nhà mình)')

# ================================================================ Tham số xếp lịch và nguồn (KD-08: HO-15, HO-16, HO-18)
FTS = 'cau-truc-tham-so-lich.xlsx'
TS = DATA['knowledge.tham_so_lich.v1.json']
TS_MAP = {'Tham số': 'tham_so', 'Nhóm tuổi, cấp học': 'nhom_tuoi', 'Giá trị mặc định': 'gia_tri',
          'Khoảng chấp nhận, vùng du di': 'khoang', 'Quy tắc (spec lập lịch)': 'quy_tac', 'Nguồn': 'nguon',
          'Mức căn cứ': 'muc_can_cu', 'Ghi chú': 'ghi_chu'}
MUC = {'Có nguồn', 'Suy từ nguồn', '[MĐ]', 'Chưa có nguồn'}


def muc(v, r, row, col):
    if txt(v) not in MUC:
        ERR.append(f'{where(L, row, col)}: chỉ nhận {", ".join(sorted(MUC))}')
        return None
    return [('muc_can_cu', txt(v))]


rows, L = open_sheet(FTS, 'Tham số', 'Mã')
sync('knowledge.tham_so_lich.v1.json', TS, 'ma', rows, L, {**{h: T(f) for h, f in TS_MAP.items() if f != 'muc_can_cu'}, 'Mức căn cứ': muc},
     new_record=lambda k: {'ma': k, 'trang_thai': 'nhap', 'ai_suy_ra': []})
red_cells('knowledge.tham_so_lich.v1.json', FTS, 'Tham số', 'Mã', TS_MAP)

apply_red()

# ================================================================ báo cáo
print(f'== Thay đổi: {len(CHG)}')
for x in CHG:
    print('  ', x)
if WARN:
    print(f'== Cảnh báo: {len(WARN)}')
    for x in WARN:
        print('  ', x)
if NOTE:
    print(f'== Ý kiến người duyệt trong Excel: {len(NOTE)}')
    for x in NOTE:
        print('  ', x)
if ERR:
    print(f'== LỖI: {len(ERR)} (không ghi file nào)')
    for x in ERR:
        print('  ', x)
    sys.exit(1)
if WRITE and DIRTY:
    for n in sorted(DIRTY):
        with open(os.path.join(HERE, n), 'w', encoding='utf-8') as f:
            json.dump(DATA[n], f, ensure_ascii=False, indent=1)
            f.write('\n')
    print('== Đã ghi:', ', '.join(sorted(DIRTY)))
elif DIRTY:
    print('== Chưa ghi. Chạy lại với --write để cập nhật:', ', '.join(sorted(DIRTY)))
    sys.exit(1)  # để CI đỏ khi quên ghi JSON, hoặc JSON bị sửa tay
else:
    print('== Excel và JSON đã khớp.')
