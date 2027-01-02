#!/usr/bin/env python3
"""Sinh hai bản dễ đọc của Bảng 1 từ dữ liệu JSON (JSON lại sinh từ Registry, xem taxonomy-to-json.py).

    Registry .md  →  taxonomy-to-json.py  →  JSON  →  taxonomy-to-doc.py  →  Excel + spec

Cách dùng (chạy từ bất kỳ đâu, sau taxonomy-to-json.py --write):
    python3 taxonomy-to-doc.py            # chỉ kiểm: Excel và spec khớp JSON (kb-audit.py gọi chế độ này)
    python3 taxonomy-to-doc.py --write    # ghi human-review-table/cau-truc-bang-01-con-nguoi.xlsx và spec-bang-01-con-nguoi-tru-cot.md

- Hai file này chỉ để đọc. Sửa nội dung thì sửa Registry ở human-review-table/bang-01-con-nguoi.taxonomy/.
- Riêng cột "Ý kiến của bạn" trong Excel là chỗ người duyệt ghi: script giữ nguyên khi sinh lại và in ra để xử lý.
Cần: Python 3.9+, openpyxl.
"""
import json, math, os, sys
from collections import Counter

try:
    from openpyxl import Workbook, load_workbook
    from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
    from openpyxl.utils import get_column_letter
except ImportError:
    sys.exit('Thiếu thư viện openpyxl: pip install openpyxl')

HERE = os.path.dirname(os.path.abspath(__file__))
XLSX = os.path.join(HERE, '..', 'human-review-table', 'cau-truc-bang-01-con-nguoi.xlsx')
SPEC = os.path.join(HERE, '..', 'spec-bang-01-con-nguoi-tru-cot.md')
GOC = 'human-review-table/bang-01-con-nguoi.taxonomy'
Y_KIEN = 'Ý kiến của bạn'


def load(name):
    with open(os.path.join(HERE, name), encoding='utf-8') as f:
        return json.load(f)


TC, YT, CMP, DT = (load(f'knowledge.{n}.json') for n in ('tru_cot.v1', 'yeu_to.v5', 'component.v1', 'target.v1'))
TEN = {x['code']: x['name'] for x in TC + YT}
TEN_CMP = {c['ma']: c['ten'] for c in CMP}
N_DT, N_CMP = Counter(t['yeu_to'] for t in DT), Counter(c['yeu_to'] for c in CMP)
N_DT_CMP = Counter(t['component'] for t in DT if t['component'])
MUC = {'hong_ky_nang': '🟡 Hổng kỹ năng', 'hoi_chuyen_gia': '🟠 Nên hỏi chuyên gia', 'ho_tro_ngay': '🔴 Cần hỗ trợ ngay'}
NHAN = {'an_toan': '⚑ An toàn', 'so_ai': '🌐 Số/AI', 'nang_luc_cong_cu': '🔧 Năng lực công cụ'}
LOAI = {'Skill': 'Kỹ năng', 'Knowledge': 'Kiến thức', 'Awareness': 'Nhận biết', 'Capacity': 'Năng lực nền', 'Value / Disposition': 'Giá trị, thái độ',
        'Habit / Behavior': 'Thói quen, hành vi'}
COT = {'dinh_nghia': 'Định nghĩa', 'gom': 'Bao gồm', 'khong_gom': 'Không bao gồm', 'muc_tieu': 'Mục tiêu đầu ra', 'thach_thuc_so_ai': 'Thách thức số & AI',
       'cach_hoa_giai': 'Cách hóa giải', 'dau_hieu': 'Dấu hiệu quan sát nhanh', 'canh_bao': 'Dấu hiệu cảnh báo', 'nhan': 'Nhãn'}


def y(ds):
    return '\n'.join(f'• {t}' for t in ds)


def duyet(r):
    cho = [COT[k] for k in r['chua_duyet']]
    return 'Đã duyệt' if not cho else 'Chưa duyệt: ' + ', '.join(cho)


# ---------------------------------------------------------------- nội dung từng sheet: (tên, [(cột, rộng)], dòng, {(dòng, cột)} ô đỏ)
def cac_sheet():
    doc = [('Bảng này là gì', '7 trụ cột, 41 yếu tố, Component và Target: con phát triển những gì, gọi tên thế nào, mã nào, ranh giới ở đâu.'),
           ('Chỉ để đọc', f'File do script sinh ra. Sửa nội dung thì sửa Registry ở thư mục {GOC}, rồi chạy script. Sửa thẳng vào đây sẽ mất ở lần sinh sau.'),
           (Y_KIEN, 'Cột cuối của mỗi sheet là chỗ bạn ghi ý kiến. Script giữ nguyên cột này khi sinh lại.'),
           ('Các lớp', f'Tầng (2) → Trụ cột ({len(TC)}) → Yếu tố ({len(YT)}) → Target ({len(DT)}). Component ({len(CMP)}) là nhóm nhỏ của Target, chỉ {len(N_CMP)} yếu tố có.'),
           ('Sheet Trụ cột', 'Định nghĩa, phạm vi, mục tiêu, thách thức số và cách hóa giải của 7 trụ cột.'),
           ('Sheet Yếu tố', 'Định nghĩa, phạm vi, ranh giới và dấu hiệu cảnh báo của 41 yếu tố.'),
           ('Sheet Cảnh báo 3 mức', 'Sàng lọc nhanh, không phải chẩn đoán. Dòng ghi "Cần nguồn" chưa được dùng để trả lời phụ huynh, dù câu chữ đã duyệt.'),
           ('Sheet Component, Target', 'Danh mục chi tiết để tra mã. Tên Target giữ tiếng Anh.'),
           ('Cột Trạng thái duyệt', 'Cho biết cột nào chủ sản phẩm chưa duyệt.'),
           ('Ô đỏ', 'Nội dung AI tự soạn, chờ duyệt.'),
           ('TAM-01', 'Là điều kiện phát triển do người lớn tạo ra, không phải năng lực của con, nên không có Target.')]
    yield 'Đọc trước', [('Mục', 28), ('Giải thích', 110)], doc, set()
    yield ('Trụ cột', [('Mã', 9), ('Trụ cột', 22), ('Tầng', 11), ('Định nghĩa', 44), ('Bao gồm', 48), ('Không bao gồm', 44), ('Mục tiêu đầu ra', 44),
                       ('Thách thức số & AI', 38), ('Cách hóa giải', 38), ('Dấu hiệu quan sát nhanh', 46), ('Số yếu tố', 9), ('Trạng thái duyệt', 24)],
           [(r['code'], r['name'], r['tang'], r['dinh_nghia'], y(r['gom']), y(r['khong_gom']), y(r['muc_tieu']), y(r['thach_thuc_so_ai']), y(r['cach_hoa_giai']),
             y(r['dau_hieu']), sum(1 for e in YT if e['core'].startswith(r['code'])), 'Chưa duyệt nội dung chi tiết' if r['chua_duyet'] else 'Đã duyệt') for r in TC], set())
    dong = [(r['code'], r['name'], r['core'], ', '.join(NHAN[n] for n in r['nhan']), r['dinh_nghia'], y(r['gom']), y(r['khong_gom']), y(r['canh_bao']),
             N_CMP[r['code']], N_DT[r['code']], duyet(r)) for r in YT]
    vt = {'gom': 5, 'khong_gom': 6, 'canh_bao': 7}
    yield ('Yếu tố', [('Mã', 10), ('Yếu tố', 24), ('Trụ cột', 22), ('Nhãn', 13), ('Định nghĩa', 58), ('Bao gồm', 46), ('Không bao gồm', 46), ('Dấu hiệu cảnh báo', 46),
                      ('Số Component', 11), ('Số Target', 9), ('Trạng thái duyệt', 24)], dong, {(i, vt[k]) for i, r in enumerate(YT) for k in r['ai_suy_ra']})
    yield ('Cảnh báo 3 mức', [('Mã', 9), ('Trụ cột', 28), ('Mức', 22), ('Biểu hiện', 90), ('Nguồn', 18), ('Trạng thái', 18)],
           [(r['code'], r['name'], MUC[c['muc']], c['bieu_hien'], ', '.join(c['nguon']) or 'Đề xuất nội bộ', 'Cần nguồn' if c['can_nguon'] else 'Chưa duyệt' if 'canh_bao' in r['chua_duyet'] else 'Đã duyệt') for r in TC for c in r['canh_bao']], set())
    yield ('Component', [('Mã', 12), ('Component', 42), ('Mã yếu tố', 11), ('Yếu tố', 42), ('Số Target', 10)],
           [(c['ma'], c['ten'], c['yeu_to'], TEN[c['yeu_to']], N_DT_CMP[c['ma']]) for c in CMP], set())
    thu = {e['code']: i for i, e in enumerate(YT)}
    yield ('Target', [('Mã', 12), ('Target', 46), ('Loại', 32), ('Mã yếu tố', 11), ('Yếu tố', 40), ('Component', 40)],
           [(t['ma'], t['ten'], f'{LOAI[t["loai"]]} ({t["loai"]})', t['yeu_to'], TEN[t['yeu_to']], f'{t["component"]} {TEN_CMP[t["component"]]}' if t['component'] else '')
            for t in sorted(DT, key=lambda t: (thu[t['yeu_to']], t['component'] or '', t['ma']))], set())


SHEETS = list(cac_sheet())


def khoa(ten, dong):
    """Khóa của một dòng để giữ ý kiến: mã; riêng sheet cảnh báo thêm câu biểu hiện."""
    return (ten, dong[0]) if ten != 'Cảnh báo 3 mức' else (ten, dong[0], dong[3])


def doc_excel():
    """Đọc file đang có: nội dung (để so) và ý kiến (để giữ)."""
    if not os.path.exists(XLSX):
        return None, {}
    wb, nd, yk = load_workbook(XLSX), {}, {}
    for ws in wb:
        hdr = [c.value for c in ws[1]]
        n = hdr.index(Y_KIEN) if Y_KIEN in hdr else len(hdr)
        nd[ws.title] = [tuple('' if v is None else v for v in r[:n]) for r in ws.iter_rows(values_only=True)]
        if n < len(hdr):
            for r in ws.iter_rows(min_row=2, values_only=True):
                if r[n]:
                    yk[khoa(ws.title, r)] = str(r[n])
    return nd, yk


def ghi_excel(yk):
    wb = Workbook()
    wb.remove(wb.active)
    vien = Border(*[Side(style='thin', color='D9D9D9')] * 4)
    for ten, cot, dong, do in SHEETS:
        ws = wb.create_sheet(ten)
        cot = cot + ([(Y_KIEN, 30)] if ten != 'Đọc trước' else [])
        for j, (h, w) in enumerate(cot, 1):
            c = ws.cell(1, j, h)
            c.font, c.fill = Font(name='Arial', size=10, bold=True, color='FFFFFF'), PatternFill('solid', fgColor='305496')
            c.alignment, c.border = Alignment(wrap_text=True, vertical='center'), vien
            ws.column_dimensions[get_column_letter(j)].width = w
        ws.row_dimensions[1].height = 30
        for i, r in enumerate(dong):
            r = tuple(r) + ((yk.get(khoa(ten, r), ''),) if ten != 'Đọc trước' else ())
            cao = 1
            for j, v in enumerate(r):
                c = ws.cell(i + 2, j + 1, v if v != '' else None)
                c.font = Font(name='Arial', size=10, bold=j < 2 and ten in ('Trụ cột', 'Yếu tố') or j == 0)
                c.alignment, c.border = Alignment(wrap_text=True, vertical='top', horizontal='center' if isinstance(v, int) else None), vien
                if (i, j) in do:
                    c.fill = PatternFill('solid', fgColor='FFC7CE')
                cao = max(cao, sum(math.ceil(max(len(x), 1) / (cot[j][1] * 0.98)) for x in str(v).split('\n')))
            ws.row_dimensions[i + 2].height = min(409, 13.5 * cao + 5)
        ws.freeze_panes = 'C2' if ten in ('Trụ cột', 'Yếu tố', 'Component', 'Target') else 'A2'
        if ten != 'Đọc trước':
            ws.auto_filter.ref = ws.dimensions
        ws.sheet_view.zoomScale = 100
        ws.page_setup.orientation, ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = 'landscape', 1, 0
        ws.sheet_properties.pageSetUpPr.fitToPage = True
        ws.print_title_rows = '1:1'
    wb.save(XLSX)


# ---------------------------------------------------------------- spec
def spec():
    o = ['<!-- File do ai-data-gen/taxonomy-to-doc.py sinh ra. Không sửa tay: sửa Registry ở human-review-table/bang-01-con-nguoi.taxonomy/. -->',
         '# Bảng 01 – Con người: 7 trụ cột, 41 yếu tố', '',
         f'Trang đọc nhanh, sinh tự động từ Registry ở `{GOC}/`. Bản Excel dễ lọc: `human-review-table/cau-truc-bang-01-con-nguoi.xlsx`.', '',
         '## 1. Cấu trúc và hệ mã', '', '```',
         'Tầng (2)', f' └─ Trụ cột ({len(TC)})', f'     └─ Yếu tố ({len(YT)})', f'         └─ Target ({len(DT)}), một phần gom theo Component ({len(CMP)})', '```', '',
         '| Tầng | Mã | Trụ cột | Tiền tố yếu tố | Yếu tố | Component | Target |', '|---|---|---|---|---:|---:|---:|']
    nhom = {r['code']: [e for e in YT if e['core'].startswith(r['code'])] for r in TC}
    for r in TC:
        es = nhom[r['code']]
        o.append(f'| {r["tang"]} | {r["code"]} | {r["name"]} | {es[0]["code"].split("-")[0]} | {len(es)} | {sum(N_CMP[e["code"]] for e in es)} | {sum(N_DT[e["code"]] for e in es)} |')
    o += [f'| | | **Tổng** | | **{len(YT)}** | **{len(CMP)}** | **{len(DT)}** |', '',
          'Mã không đánh số lại. TAM-01 là điều kiện phát triển nên không có Target. Bảng đổi mã cũ và các yếu tố hay đi cùng nhau: phụ lục của `02_Factor_Registry.md`.', '',
          '## 2. Trạng thái duyệt', '']
    dn = sum('dinh_nghia' not in e['chua_duyet'] for e in YT)
    ct = sum(not e['chua_duyet'] for e in YT)
    o += [f'- Định nghĩa yếu tố: {dn}/{len(YT)} đã duyệt.', f'- Nội dung chi tiết của yếu tố (bao gồm, không bao gồm, cảnh báo, nhãn): {ct}/{len(YT)} đã duyệt.',
          f'- Nội dung trụ cột: {sum(not r["chua_duyet"] for r in TC)}/{len(TC)} đã duyệt.',
          f'- Cảnh báo còn thiếu nguồn: {sum(c["can_nguon"] for r in TC for c in r["canh_bao"])} dòng. Pal trả lời về an toàn theo quy tắc AT-, không theo bảng cảnh báo ở đây.', '',
          '## 3. Từng trụ cột', '', 'Nhãn: ' + ' · '.join(NHAN.values()) + '. Chữ *AI soạn* là nội dung chờ duyệt.', '']
    for r in TC:
        o += [f'### {r["code"]} · {r["name"]}', '', r['dinh_nghia'], '']
        for k in ('muc_tieu', 'khong_gom', 'thach_thuc_so_ai', 'cach_hoa_giai'):
            o += [f'**{COT[k]}**', ''] + [f'- {t}' for t in r[k]] + ['']
        o += ['**Cảnh báo**', '', '| Mức | Biểu hiện | Nguồn |', '|---|---|---|']
        o += [f'| {MUC[c["muc"]]} | {c["bieu_hien"]} | {", ".join(c["nguon"]) or "đề xuất nội bộ"}{" · **cần nguồn**" if c["can_nguon"] else ""} |' for c in r['canh_bao']]
        o += ['', '| Mã | Yếu tố | Định nghĩa | Không bao gồm | Dấu hiệu cảnh báo | Nhãn | Target |', '|---|---|---|---|---|---|---:|']
        for e in nhom[r['code']]:
            cb = '<br>'.join(e['canh_bao']) + (' *(AI soạn)*' if 'canh_bao' in e['ai_suy_ra'] else '')
            o.append(f'| {e["code"]} | {e["name"]} | {e["dinh_nghia"]} | {"<br>".join(e["khong_gom"]) or "—"} | {cb} | {" ".join(NHAN[n][0] for n in e["nhan"])} | {N_DT[e["code"]] or "—"} |')
        o.append('')
    o += ['## 4. Component', '', '| Mã | Component | Yếu tố | Target |', '|---|---|---|---:|']
    o += [f'| {c["ma"]} | {c["ten"]} | {c["yeu_to"]} {TEN[c["yeu_to"]]} | {N_DT_CMP[c["ma"]]} |' for c in CMP]
    o += ['', f'Danh sách {len(DT)} Target: sheet Target của Excel, hoặc `04_Master_Development_Target_Registry.md`.', '']
    return '\n'.join(o)


nd, yk = doc_excel()
lech = []
muon = {ten: [tuple(h for h, _ in cot)] + [tuple(r) for r in dong] for ten, cot, dong, _ in SHEETS}
if nd != muon:
    lech.append(os.path.basename(XLSX))
cu = open(SPEC, encoding='utf-8').read() if os.path.exists(SPEC) else None
if cu != spec():
    lech.append(os.path.basename(SPEC))
con = {khoa(ten, r) for ten, _, dong, _ in SHEETS for r in dong}
mat = [k for k in yk if k not in con]
for k, v in yk.items():
    print(f'   Ý kiến {" / ".join(map(str, k))}: {v}')
if mat and '--write' in sys.argv:
    print(f'== LỖI: {len(mat)} ý kiến nằm ở dòng không còn trong Registry, ghi sẽ làm mất: {mat}. Xử lý ý kiến rồi xóa ô đó, chạy lại.')
    sys.exit(1)
if lech and '--write' in sys.argv:
    if XLSX.endswith(lech[0]):
        ghi_excel(yk)
    with open(SPEC, 'w', encoding='utf-8') as f:
        f.write(spec())
    print('== Đã ghi:', ', '.join(lech))
elif lech:
    print(f'== LỖI: {", ".join(lech)} khác JSON của Bảng 1 (bản sinh, không sửa tay). Chạy taxonomy-to-doc.py --write.')
    sys.exit(1)
else:
    print('== Excel và spec Bảng 1 khớp JSON.')
