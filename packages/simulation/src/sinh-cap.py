#!/usr/bin/env python3
"""Xuất ma trận cấp tương đồng từ bản tham chiếu cap-tuong-dong.py để bộ kiểm đối chiếu, không dùng mã của bộ xếp lịch."""
import importlib.util, json, os
D = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../app-design-document/Database-design-document/ai-data-gen'))
sp = importlib.util.spec_from_file_location('ctd', D + '/cap-tuong-dong.py'); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
g = {b['ma']: m.ghep(b) for b in m.BT}
print(json.dumps({a: {b: m.cap(g[a], g[b])[0] for b in g if b != a} for a in g}))
