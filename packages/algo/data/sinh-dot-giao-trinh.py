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
                    'ut': ut, 'ut_suy_ra': suy, 'he': 'Hè' in rest or 'hè' in rest or 'Sau thi' in rest, 'an_toan_mo_dau': ma.endswith('-0'),
                    'nhom_b': any(u.startswith('UT-B') for u in ut)})
json.dump(out, open(os.path.join(os.path.dirname(__file__), 'dot-giao-trinh.v1.json'), 'w'), ensure_ascii=False, indent=1)
for d in out: print(d['ma'], d['ten'][:28], d['thang'], d['so_tuan'], d['phut'], d['ut'], 'hè' if d['he'] else '', 'B' if d['nhom_b'] else '')
