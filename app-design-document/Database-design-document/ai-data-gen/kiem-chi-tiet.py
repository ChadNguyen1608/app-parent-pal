"""Kiểm knowledge.chi_tiet_hoat_dong.v1.json với kho. python3 kiem-chi-tiet.py"""
import json, pathlib, re, sys
K = pathlib.Path(__file__).parent
doc = lambda f: json.load(open(K / f"knowledge.{f}.json", encoding="utf-8"))
ds = lambda d: d if isinstance(d, list) else next(v for v in d.values() if isinstance(v, list))
hd = {h["code"]: h for h in ds(doc("hoat_dong.v5"))}
bt = {}
for b in ds(doc("bien_the_hoat_dong.v1")): bt.setdefault(b["ma_hd"], set()).add(b["ma"])
test = {t["ma"]: t for t in ds(doc("bai_test.v1"))}
KIEU = {"mot_minh", "cung_bo_me", "cung_ban", "khong_dung_cu", "co_dung_cu"}
CAM = re.compile(r"giảm cân|béo|thừa cân|hơn các bạn|cùng trang lứa|vượt trội", re.I)
loi = []
for c in ds(doc("chi_tiet_hoat_dong.v1")):
    m, h = c["ma_hd"], hd.get(c["ma_hd"])
    if not h: loi.append(f"{m}: không có trong kho"); continue
    def can(dk, chu, m=m):
        if not dk: loi.append(f"{m}: {chu}")
    can({b["ma"] for b in c["bien_the"]} == bt[m], "biến thể không khớp kho")
    k = {x["kieu"] for x in c["kieu_choi"]}
    can({"mot_minh", "cung_bo_me", "cung_ban"} <= k <= KIEU, "thiếu hoặc lạ kiểu chơi")
    phut = sum(b.get("phut") or 0 for b in c["cac_buoc"])
    can((h["s_min"] or 0) <= phut <= (h["s_max"] or 999), f"tổng phút {phut} ngoài kho")
    lo, hi = h["tuoi_phu_hop_tu"] or 0, h["tuoi_phu_hop_den"] or 18
    can(all(lo <= x["tu"] <= x["den"] <= hi for x in c["theo_tuoi"] + c["muc_tieu"]["vi_du"]), "tuổi ngoài Tuổi Phù Hợp")
    can(all(t in test and m in test[t]["hoat_dong"] for t in c["muc_tieu"].get("bai_test") or []), "bài test không thuộc hoạt động")
    can(c["luu_y"]["an_toan"] and c["luu_y"]["dung_khi"], "thiếu lưu ý an toàn")
    can(len(c["nguon"]) >= 2 and all(x["link"].startswith("http") for x in c["nguon"]), "thiếu nguồn")
    can(not CAM.search(json.dumps({a: b for a, b in c.items() if a not in ("nguon", "can_xem_lai")}, ensure_ascii=False)), "có từ cần tránh")
# Ghi chú bắt buộc theo chủ sản phẩm (D-131).
CO = {c["ma_hd"]: c for c in ds(doc("chi_tiet_hoat_dong.v1"))}
for m, chu in {"HD01-23": "một mình", "HD01-13": "người hướng dẫn", "HD04-04": "hướng dẫn", "HD01-06": "huấn luyện viên"}.items():
    if chu not in CO[m].get("ghi_chu", ""): loi.append(f"{m}: thiếu ghi chú {chu}")
if any(k["kieu"] == "cung_ban" and k["hop"] for k in CO["HD01-23"]["kieu_choi"]): loi.append("HD01-23: không được có cách chơi với bạn")
for x in loi: print("LỖI", x)
print(f"{len(ds(doc('chi_tiet_hoat_dong.v1')))} hoạt động, {len(loi)} lỗi")
sys.exit(bool(loi))
