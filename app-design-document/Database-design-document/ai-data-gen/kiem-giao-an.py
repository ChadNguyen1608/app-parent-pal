"""Kiểm giáo án ở ../activities/ai-data-gen/ACT.*.json (QD-93, D-134). python3 kiem-giao-an.py. Có gói `chess` thì kiểm thêm từng nước cờ."""
import json, pathlib, re, sys
K = pathlib.Path(__file__).parent
doc = lambda f: json.load(open(K / f"knowledge.{f}.json", encoding="utf-8"))
CAM = re.compile(r"giảm cân|béo|thừa cân|hơn các bạn|cùng trang lứa|vượt trội", re.I)
BT = {b["ma"] for b in doc("bien_the_hoat_dong.v1")}
NEP = {b["ma"] for b in doc("bien_the_hoat_dong.v1") if b.get("la_nep")}
GD = {g["ma"]: g for g in doc("giai_doan_bien_the.v1")}
GA = [json.loads(f.read_text(encoding="utf-8")) for f in sorted((K.parent / "activities" / "ai-data-gen").glob("ACT.*.json"))]
loi = [] if GA else ["không thấy giáo án nào"]
for g in GA:
    m = g["ma"]
    def can(dk, chu, m=m):
        if not dk: loi.append(f"{m}: {chu}")
    can(g["bien_the"] in BT, "biến thể không có trong kho")
    so = [b["so"] for b in g["buoi"]]
    can(so == list(range(1, len(so) + 1)), "số buổi không liên tục")
    can([x for c in g["chang"] for x in range(c["buoi"][0], c["buoi"][1] + 1)] == so, "các chặng không phủ đúng các buổi")
    # Khung chưa duyệt thì giai đoạn trong kho chưa đổi, bộ xếp lịch chưa dùng giáo án này (D-136).
    DUYET = g["khung_trang_thai"] == "da_duyet"
    can([c["giai_doan"] for c in g["chang"]] == [f"{g['bien_the']}#{i}" for i in range(1, len(g["chang"]) + 1)], "mã giai đoạn của các chặng không theo thứ tự")
    can(not DUYET or [c["giai_doan"] for c in g["chang"]] == [x for x in GD if x.startswith(g["bien_the"] + "#")], "chặng không khớp giai đoạn trong kho")
    if g["bien_the"] != "HD02-03:vua":
        can(g.get("an_toan") and len(g["an_toan"]["luon_nho"]) >= 2 and g["an_toan"]["dung_khi"], "thiếu phần An toàn")
        can(all(c.get("xong_khi") for c in g["chang"]), "có chặng thiếu 'Xong chặng khi'")
    can(not CAM.search(json.dumps({k: v for k, v in g.items() if k not in ("khoa_hoc", "nguon_khac")}, ensure_ascii=False)), "có từ cần tránh")
    for t in g["thoi_gian"]:
        nhom = f"{t['tu']}–{t['den']}"
        can(sum(p["phut"][nhom] for p in g["khung_buoi"]) == t["phut"], f"tổng phút tuổi {nhom} không bằng {t['phut']}")
        # Môn dài học hè, 2–3 buổi mỗi tuần (QD-94). Chỉ kiểm bản chi tiết; bản cũ được thay dần.
        can(not (g.get("muc_nguon") and len(so) > 16 and t["phut"] >= 20 and g["bien_the"] not in NEP) or 2 <= t["buoi_hoc_tuan"] <= 3, f"môn dài, tuổi {nhom} cần 2–3 buổi học mỗi tuần")
        can(not DUYET or all(GD[c["giai_doan"]]["nhip_mac_dinh"] == t["buoi_hoc_tuan"] + t["buoi_choi_tuan"] for c in g["chang"]), "nhịp không khớp kho")
    can(sum(k["vai_tro"] == "chinh" for k in g["khoa_hoc"]) == 1 and len(g["khoa_hoc"]) >= 2, "cần 1 khóa chính và ít nhất 1 khóa đối chiếu")
    can(all(k["link"].startswith("http") for k in g["khoa_hoc"] + g["nguon_khac"]), "thiếu link nguồn")
    for c in g["chang"]:
        can(any(b.get("kiem_tra") for b in g["buoi"] if b["chang"] == c["so"]), f"chặng {c['so']} thiếu bài kiểm tra")
    for b in g["buoi"]:
        can(all(b.get(k) for k in ("ten", "muc_tieu", "khoi_dong", "bai_moi", "luyen", "xem_lai", "hay_nham", "xong_khi")) and (b.get("cau_do") or b.get("viec_ve_nha")), f"buổi {b['so']} thiếu mục")
        for t in b["the_co"]:
            h = t["fen"].split("/")
            can(len(h) == 8 and all(sum(int(x) if x.isdigit() else 1 for x in r) == 8 for r in h), f"buổi {b['so']}: thế cờ sai {t['fen']}")
            can(t["hoi"] and t["dap"] and all(re.fullmatch("[a-h][1-8]", o) for o in t["o"]), f"buổi {b['so']}: thế cờ thiếu câu hỏi, đáp án")
            try: import chess
            except ImportError: continue
            x = chess.Board(None); x.set_board_fen(t["fen"])
            if t.get("nuoc"):
                n = chess.Move.from_uci(t["nuoc"]); can(x.is_valid() and n in x.legal_moves, f"buổi {b['so']}: nước {t['nuoc']} không hợp lệ")
                if "chiếu hết trong một nước" in t["hoi"]:
                    het = []
                    for y in x.legal_moves:
                        x.push(y); het += [y] if x.is_checkmate() else []; x.pop()
                    can(het == [n], f"buổi {b['so']}: {t['fen']} có {len(het)} cách chiếu hết")
            if t["hoi"].startswith("Tới lượt Đen"):
                x.turn = False; can(x.is_checkmate() if t["dap"].startswith("Chiếu hết") else x.is_stalemate(), f"buổi {b['so']}: sai kết quả {t['fen']}")
for x in loi: print("LỖI", x)
print(f"{len(GA)} giáo án, {len(loi)} lỗi")
sys.exit(bool(loi))
