#!/usr/bin/env python3
"""Sinh chi-phi.v1.json: tiền mua đồ một lần và tiền mỗi tháng của từng hoạt động (nghìn đồng, [thấp, cao]).
Số lấy từ cột "Ghi chú chi phí" của kho (Bảng 3, sheet Xếp lịch); dòng có uoc_tinh=true là Claude ước, chờ duyệt.
Khóa là mã biến thể hoặc mã hoạt động gốc; biến thể đứng trước. Không có trong bảng = 0 đồng (kho ghi miễn phí, có sẵn, hoặc đồ nhà đã có).
Chạy: python3 packages/algo/data/sinh-chi-phi.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
KHO = json.load(open(os.path.join(D, '../../../app-design-document/Database-design-document/ai-data-gen/knowledge.hoat_dong.v5.json')))
GHI = {h['code']: h.get('cost_note') for h in KHO}
# mã: (món, mua một lần, mỗi tháng, ước tính)
B = {
 'HD01-01': ('Dây nhảy', [50, 150], None, False),
 'HD01-05': ('Vợt, cầu', [300, 800], None, False), 'HD01-05:tang': ('Vợt, cầu', [300, 800], None, False),
 'HD01-11': ('Vợt, bóng bàn', [200, 500], None, True),
 'HD01-13': ('Giày patin hoặc ván, đồ bảo hộ', [500, 1500], None, False),
 'HD01-14:day_khang_luc': ('Dây kháng lực', [100, 250], None, True),
 'HD01-14:gym': ('Phòng tập', None, [300, 800], True),
 'HD01-19': ('Quả cầu', [20, 50], None, False),
 'HD02-01': ('Sách (0 đồng nếu mượn thư viện)', None, [0, 200], False),
 'HD02-02': ('Sổ nhật ký', [30, 150], None, False),
 'HD02-03:vua': ('Bộ cờ vua', [100, 300], None, False), 'HD02-03:tuong': ('Bộ cờ tướng', [100, 300], None, False),
 'HD02-03:vay': ('Bộ cờ vây', [100, 300], None, False), 'HD02-03:the_co': ('Bộ cờ', [100, 300], None, False),
 'HD02-04:doi_khang': ('Bộ board game', [200, 600], None, False), 'HD02-04:hop_tac': ('Bộ board game', [200, 600], None, False),
 'HD02-04:uno': ('Bộ Uno', [50, 150], None, True), 'HD02-04:meo_no': ('Bộ Mèo nổ', [100, 250], None, True),
 'HD02-04:co_ty_phu': ('Bộ cờ tỷ phú', [100, 300], None, True), 'HD02-04:bai_tay': ('Bộ bài', [10, 30], None, True),
 'HD02-05': ('Đồ thí nghiệm nhỏ', None, [50, 200], False),
 'HD02-10:rubik': ('Rubik', [50, 200], None, False), 'HD02-10:sudoku': ('Sách Sudoku', [30, 100], None, False), 'HD02-10:tangram': ('Bộ Tangram', [30, 100], None, False),
 'HD02-11': ('Sách tranh (0 đồng nếu mượn thư viện)', None, [0, 150], False),
 'HD03-01': ('Nhạc cụ nhỏ (ukulele, sáo)', [300, 1000], None, False),
 'HD03-03': ('Giấy, màu vẽ', [50, 200], None, False), 'HD03-03:so': ('Sổ vẽ, bút', [30, 100], None, False),
 'HD03-05': ('Đất nặn, đất sét', [100, 400], None, False),
 'HD03-06': ('Giấy, keo, kéo', [30, 100], None, False), 'HD03-06:may_bay_giay': ('', None, None, False),
 'HD03-07': ('Sổ, bút vẽ truyện', [30, 100], None, False),
 'HD04-01': ('Bộ lắp ráp cơ bản', [200, 500], None, False), 'HD04-01:xep_coc': ('Cốc giấy', [20, 50], None, True),
 'HD04-01:nha_la_bai': ('Bộ bài', [10, 30], None, True), 'HD04-01:xep_do': ('', None, None, False),
 'HD04-02': ('Bộ kit mạch điện', [500, 1500], None, False),
 'HD04-03': ('Kim, chỉ, vải', [50, 100], None, False), 'HD04-04': ('Bộ dụng cụ mộc nhỏ', [200, 500], None, False),
 'HD05-05': ('Vốn ban đầu', [200, 500], None, False), 'HD05-09': ('Đồ góc bình yên', [50, 200], None, False),
 'HD05-17': ('Bình nước', [100, 200], None, False),
 'HD06-03': ('Mỗi chuyến cắm trại', None, [300, 1500], False),
 'HD06-05': ('Chậu, đất, hạt giống', [50, 200], None, False), 'HD06-06:mac_dinh': ('Thức ăn, chăm vật nuôi', None, [200, 1000], False),
}
out = {}
for ma, (mon, mua, thang, uoc) in B.items():
    assert ma.split(':')[0] in GHI, ma
    out[ma] = {'mon': mon, 'mua': mua, 'thang': thang, 'uoc_tinh': uoc, 'ghi_chu_kho': GHI[ma.split(':')[0]]}
json.dump(out, open(os.path.join(D, 'chi-phi.v1.json'), 'w'), ensure_ascii=False, indent=1)
print(len(out), 'dòng,', sum(x['uoc_tinh'] for x in out.values()), 'ước tính')
