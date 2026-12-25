#!/usr/bin/env python3
"""Sinh dot-giao-trinh.v1.json từ 4 file giáo trình kỹ năng mềm và bảng ưu tiên kỹ năng.
Chạy: python3 packages/algo/data/sinh-dot-giao-trinh.py"""
import json, os, re
G = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../app-design-document/Database-design-document'))
UT = json.load(open(f'{G}/ai-data-gen/knowledge.uu_tien_ky_nang.v1.json'))['ut']
ma_ut = {}
for u in UT:
    for cap, s in (u.get('dot_giao_trinh') or {}).items():
        for x in re.split(r',\s*', s or ''):
            x = x.strip()
            if not re.fullmatch(r'(?:(?:TH|THCS|THPT|MN)-)?[A-Z0-9][A-Z0-9.\-]*', x): continue
            m = x if re.match(r'(TH|THCS|THPT|MN)-', x) else f'{cap}-{x}'
            ma_ut.setdefault(m, set()).add(u['ma_UT'])
# Mầm non chưa có trong bảng UT: nối theo tên kỹ năng [suy ra]
TEN_UT = [('Tự nhận thức', 'UT-B05'), ('Quản lý cảm xúc', 'UT-B05'), ('Làm việc nhóm', 'UT-B08'), ('Giải quyết vấn đề', 'UT-B07'), ('Sáng tạo', 'UT-B07'),
          ('Thích ứng', 'UT-B09'), ('Giao tiếp', 'UT-B06'), ('Ra quyết định', 'UT-B10'), ('Quản lý thời gian', 'UT-B04'), ('Tư duy phản biện', 'UT-B02')]
# Dòng "Mỗi tuần" của hai đợt này ghi hạt nhân trước bài học; sửa theo phần bài học.
PHUT = {'THCS-A1': [15, 30], 'THCS-B5': [15, 30]}
# Thứ tự dấu hiệu theo lúc bài tương ứng được học (giáo trình THCS-A4 xếp dấu hiệu khác thứ tự bài).
THU_TU = {'THCS-A4': [1, 0, 2, 3]}
# Việc hằng ngày của đợt (dòng "Mỗi ngày" trong giáo trình), chỉ ghi việc có giờ cố định buổi tối; việc "khi có dịp" hoặc "không bắt buộc" thì bỏ. Phút lấy cận trên, tối đa 5.
HANG_NGAY = {'MN-A1': 'Hỏi "Hôm nay con thấy thế nào?"', 'MN-A3': 'Cất đồ chơi cùng nhau', 'MN-C4': 'Ôn thẻ hình', 'MN-C5': 'Nhìn, nghĩ, thắc mắc', 'MN-B1': 'Hỏi "Bạn ấy thấy sao?" khi đọc truyện',
             'TH-A1': 'Xem bảng buổi tối', 'TH-A2': 'Ba câu cảm xúc', 'TH-A3': 'Kể một chuyện hôm nay', 'TH-A4': 'Mỗi người một phần sau bữa tối', 'TH-B1': 'Thẻ hỏi đáp', 'TH-B2': 'Chuyện 1 phút',
             'TH-B3': 'Ba điều khó nhất hôm nay', 'TH-B4': 'Hỏi "Họ muốn mình làm gì?"', 'TH-B5': 'Một việc tốt 5 phút', 'TH-L5H': 'Kế hoạch A, kế hoạch B', 'THCS-A4': 'Hỏi "Ai nói? Bằng chứng đâu?"',
             'THCS-B1': 'Gấp sách, kể ba điều', 'THPT-10.1': 'Nhật ký đã làm được gì', 'THPT-10.2': 'Gấp sách, tự hỏi', 'THPT-11.10': 'Một dòng nhật ký kế hoạch'}
def lop_cua(ma, part):
    if ma.startswith('THPT-'): return [int(ma[5:7])] if len(ma) > 7 else [10, 11, 12]
    d = re.search(r'Tuổi/lớp: ([^·\n]*)', part)
    if not d or ma.startswith('MN'): return []
    t = re.sub(r'lớp 6\)?\s*$', '', d[1]) if ma == 'TH-L5H' else d[1].split(';')[0]
    if ma == 'TH-L5H': return [5]
    k = re.search(r'lớp (\d+)(?:–| đến lớp )(\d+)', t)
    if k: return list(range(int(k[1]), int(k[2]) + 1))
    x = sorted({int(a) for a in re.findall(r'lớp (\d+)', t)} | {int(b) for b in re.findall(r'lớp \d+ và (\d+)', t)})
    return [9] if '-L9-' in ma else x
out = []
for f, cap in (('05-giao-trinh-mam-non', 'MN'), ('06-giao-trinh-tieu-hoc', 'TH'), ('07-giao-trinh-thcs', 'THCS'), ('08-giao-trinh-thpt', 'THPT')):
    s = open(f'{G}/knowledge/soft-skills/content-{f}.md').read()
    for part in re.split(r'\n## ', s)[1:]:
        h = part.split('\n')[0]
        m = re.match(r'((?:MN|THCS|THPT|TH)-[\w.]+(?:-[\w]+)?) · (.*)', h)
        if not m: continue
        ma, rest = m.groups()
        tg = next((l for l in part.split('\n') if 'Tổng thời gian' in l), '')
        mt = ' '.join(l for l in part.split('\n') if re.match(r'- Mỗi tuần', l))
        tuan = re.search(r'(\d+) tuần', tg.split(',', 1)[-1]) or re.search(r'(\d+) tuần', h)
        ph = re.search(r'(\d+)(?:–(\d+))? phút', re.sub(r'họp gia đình[^.;,]*', '', mt))
        th = re.search(r'tháng (\d+)(?:–(\d+))?', h)
        ten, _, kem = rest.partition(': ')[2].partition(' — đi kèm ')
        ut = sorted(ma_ut.get(ma, set())); suy = False
        if not ut:
            ut = [u for t, u in TEN_UT if ten.startswith(t)]; suy = bool(ut)
        # Dấu hiệu cuối đợt: mục "Cuối đợt, con có thể" của giáo trình, bỏ phần hoàn cảnh thường thấy.
        muc = re.search(r'\*\*Cuối[^\n]*con có thể[^\n]*\n((?:- [^\n]*\n)+)', part)
        dau = [re.split(r'\s*(?:\(thường thấy|\(Thường thấy|\.\s*Thường thấy|Thường thấy|,\s*thường thấy)', x[2:])[0].replace('**', '').strip().rstrip('.') + '.' for x in muc[1].strip().split('\n')] if muc else []
        bai = [(int(a), b.strip()) for a, b in re.findall(r'#### Bài \d+ \(tuần (\d+)[^)]*\): ([^\n]*?) — ', part)]
        out.append({'ma': ma, 'cap': cap, 'ten': ten or rest, 'ky_nang_kem': kem or None, 'thang': [int(th[1]), int(th[2] or th[1])] if th else None,
                    'so_tuan': int(tuan[1]) if tuan else 8, 'phut': PHUT.get(ma) or [int(ph[1]), int(ph[2] or ph[1])] if ph else [15, 20], 'buoi_moi_tuan': 1, 'dau_hieu': [dau[i] for i in THU_TU[ma]] if ma in THU_TU else dau, 'bai': bai,
                    'lop': lop_cua(ma, part), **({'hang_ngay': {'ten': HANG_NGAY[ma], 'phut': 5}} if ma in HANG_NGAY else {}),
                    'ut': ut, 'ut_suy_ra': suy, 'he': 'Hè' in rest or 'hè' in rest or 'Sau thi' in rest, 'an_toan_mo_dau': ma.endswith('-0'),
                    'nhom_b': any(u.startswith('UT-B') for u in ut)})
json.dump(out, open(os.path.join(os.path.dirname(__file__), 'dot-giao-trinh.v1.json'), 'w'), ensure_ascii=False, indent=1)
for d in out: print(d['ma'], d['ten'][:28], d['thang'], d['so_tuan'], d['phut'], d['ut'], 'hè' if d['he'] else '', 'B' if d['nhom_b'] else '')
