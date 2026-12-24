#!/usr/bin/env python3
"""Cấp tương đồng giữa hai biến thể (HO-02; KA-05, KA-06). Bản tham chiếu: code thuật toán phải cho cùng kết quả.

Cách chạy:
  python3 ai-data-gen/cap-tuong-dong.py HD02-03:vua          # so biến thể này với các biến thể khác
  python3 ai-data-gen/cap-tuong-dong.py HD02-03:vua --mac-dinh  # chỉ so với biến thể mặc định của hoạt động khác

Quy ước (QD-42, 14/12/2026):
- Giá trị của biến thể = giá trị đã ghép (biến thể → hoạt động gốc).
- Tập nét đầy đủ = `net` ∪ nét suy ra (bảng NET_SUY_RA dưới đây).
- Nét chia hai loại. Nét nội dung (con thích cái gì) dùng ở cấp 2–5. Nét hình thức (cách tổ chức) chỉ dùng ở cấp 6.
- Xét từ cấp 1 xuống, gặp cấp đầu tiên khớp thì dừng.
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
NET_NOI_DUNG = {'chien_thuat', 'doi_khang', 'co_thang_thua', 'doc_y_nguoi_khac', 'lap_ke_hoach', 'cam_thu_tham_my',
                'cham_soc', 'van_dong', 'san_pham', 'kham_pha', 'ngoai_troi'}
NET_HINH_THUC = {'co_luat_ro', 'luyen_lap', 'tinh', 'mot_minh', 'nhom'}
# Luật suy nét từ trường đang có (KA-06): trường, giá trị → nét
NET_SUY_RA = [
    ('dong_tinh', 'Động', 'van_dong'), ('dong_tinh', 'Tĩnh', 'tinh'),
    ('participants', 'mot_minh', 'mot_minh'), ('participants', 'hai_nguoi', 'nhom'), ('participants', 'nhom', 'nhom'),
    ('tinh_chat', 'Chế tạo sản phẩm', 'san_pham'), ('tinh_chat', 'Khám phá mở', 'kham_pha'),
    ('tinh_chat', 'Luyện kỹ năng lặp lại', 'luyen_lap'), ('tinh_chat', 'Thói quen', 'luyen_lap'),
    ('location', 'ngoai_troi', 'ngoai_troi'),  # location là danh sách: có ngoai_troi là đủ
]


def load(n):
    return json.load(open(os.path.join(HERE, n), encoding='utf-8'))


A = {a['code']: a for a in load('knowledge.hoat_dong.v5.json') if a.get('trang_thai') != 'chuyen_sang_cong_cu'}
BT = load('knowledge.bien_the_hoat_dong.v1.json')
# Trụ cột của hoạt động = trụ cột của các Target Primary (D-98; trước 24/12/2026 là yếu tố Gốc)
_YT = {t['ma']: t['yeu_to'] for t in load('knowledge.target.v1.json')}
TRU_COT = {}
for _x in load('knowledge.hoat_dong_target.v1.json'):
    if _x['vai_tro'] == 'primary':
        TRU_COT.setdefault(_x['ma_hd'], set()).add(_YT[_x['ma_target']].split('-')[0])


def ghep(b):
    """Giá trị đã ghép của một biến thể."""
    a = A[b['ma_hd']]
    out = dict(a)
    out.update({k: v for k, v in b.items() if v is not None and k not in ('ma', 'ma_hd', 'trang_thai', 'ai_suy_ra')})
    out['ma'], out['ma_hd'] = b['ma'], b['ma_hd']
    return out


def nets(v):
    s = set(v.get('net') or []) | set(v.get('net_chinh') or [])  # nét chính luôn là nét của hoạt động
    for f, val, n in NET_SUY_RA:
        x = v.get(f)
        if f == 'location':
            if val in [y.strip() for y in (x or '').split(',')]:
                s.add(n)
        elif x == val:
            s.add(n)
    return s


def tru_cot(v):
    return TRU_COT.get(v['ma_hd'], set())


def cap(x, y):
    """Trả về (cấp, nét chung) giữa hai biến thể đã ghép."""
    if x['ma_hd'] == y['ma_hd']:
        return 1, []
    nc = (set(x.get('net_chinh') or []) & set(y.get('net_chinh') or [])) & NET_NOI_DUNG
    if nc and x['group'] == y['group']:
        return 2, sorted(nc)
    if nc:
        return 3, sorted(nc)
    nd = nets(x) & nets(y) & NET_NOI_DUNG
    if len(nd) >= 2 and not (tru_cot(x) & tru_cot(y)):
        return 4, sorted(nd)
    if nd:
        return 5, sorted(nd)
    ht = nets(x) & nets(y) & NET_HINH_THUC
    if x.get('to_chuc') == y.get('to_chuc') or len(ht) >= 2:
        return 6, sorted(ht) or [x.get('to_chuc')]
    return 7, []


def chay(goc, mac_dinh=False):
    g = ghep(next(b for b in BT if b['ma'] == goc))
    out = []
    for b in BT:
        if b['ma'] == goc or (mac_dinh and not b.get('mac_dinh') and b['ma_hd'] != g['ma_hd']):
            continue
        lv, chung = cap(g, ghep(b))
        out.append((b['ma'], b['ten'], lv, chung))
    return sorted(out, key=lambda r: (r[2], r[0]))


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    rows = chay(sys.argv[1], '--mac-dinh' in sys.argv)
    for ma, ten, lv, chung in rows:
        print(f'{lv}  {ma:22} {ten[:40]:40} {", ".join(chung)}')
    from collections import Counter
    c = Counter(r[2] for r in rows)
    print('Theo cấp:', ', '.join(f'{k}: {c.get(k, 0)}' for k in range(1, 8)))
