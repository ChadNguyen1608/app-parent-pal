#!/usr/bin/env python3
"""Sinh dữ liệu cho app từ file .md của từng hoạt động và từng bài test (D-134).

    python3 activity-to-json.py           # so, không ghi; mã thoát 1 nếu lệch (CI)
    python3 activity-to-json.py --write   # ghi

Đọc:  ../activities/ACT.<mã>.<tên>.md                    giáo án, người sửa
      ../assessment/ASM.<mã>.<tên>.md                    bài test, người sửa
Ghi:  ../activities/ai-data-gen/ACT.<mã>.<tên>.json      app và bộ xếp lịch đọc
      knowledge.bai_test.v1.json                         chỉ các bài đã có file .md; bài khác giữ nguyên
      khối "Từ kho" trong file .md của hoạt động         tuổi, mục tiêu, bài test lấy từ kho
      ACT.muc-luc.md, ASM.muc-luc.md                     mục lục
Sai khuôn thì báo lỗi kèm tên file và không ghi gì. Chạy sau cùng, sau excel-to-json.py và taxonomy-to-json.py.
"""
import json, pathlib, re, sys

K = pathlib.Path(__file__).resolve().parent
ACT, ASM = K.parent / "activities", K.parent / "assessment"
doc = lambda f: json.loads((K / f"knowledge.{f}.json").read_text(encoding="utf-8"))
HD = [h for h in doc("hoat_dong.v5") if h["trang_thai"] != "chuyen_sang_cong_cu"]
TEN_HD = {h["code"]: h["name"] for h in HD}
BT = {b["ma"]: b for b in doc("bien_the_hoat_dong.v1")}
TARGET = {t["ma"]: t for t in doc("target.v1")}
YT = {y["code"]: y for y in doc("yeu_to.v5")}
TC = doc("tru_cot.v1")
CMP = {c["ma"]: c for c in doc("component.v1")}
NOI = doc("hoat_dong_target.v1")
DAU, CUOI = "<!-- Từ kho, máy tự điền, không sửa tay -->", "<!-- Hết phần từ kho -->"
CACH = {"bai_do": "Bài đo", "danh_sach": "Danh sách việc", "thoi_quen": "Thói quen", "quan_sat": "Quan sát", "san_pham": "Sản phẩm", "mo_ta": "Chỉ mô tả"}


class Sai(Exception): pass


def can(dk, chu):
    if not dk: raise Sai(chu)


# ---------- đọc .md ----------
def dau_file(s):
    m = re.match(r"---\n(.*?)\n---\n", s, re.S)
    can(m, "thiếu phần đầu file giữa hai dòng ---")
    d = {}
    for dong in m[1].split("\n"):
        can(": " in dong, f"đầu file: dòng không đúng dạng 'khóa: giá trị': {dong}")
        k, v = dong.split(": ", 1); d[k] = v.strip()
    return d, s[m.end():]


def lay(d, *khoa):
    for k in khoa: can(d.get(k), f"đầu file thiếu {k}")
    return [d[k] for k in khoa]


def phan(s, cap):
    """Tách theo đề mục cấp `cap`: [(tên, nội dung)]; phần trước đề mục đầu có tên rỗng."""
    o, ten, gom = [], "", []
    for dong in s.split("\n"):
        m = re.match(rf"#{{{cap}}} (.+)$", dong)
        if m: o.append((ten, "\n".join(gom))); ten, gom = m[1].strip(), []
        else: gom.append(dong)
    return o + [(ten, "\n".join(gom))]


def muc(ds, ten):
    x = [n for t, n in ds if t == ten]
    can(len(x) == 1, f"cần đúng một mục '{ten}', đang có {len(x)}")
    return x[0]


def truong(s, ten, bat_buoc=True):
    """Dòng '**Tên:** nội dung'."""
    x = re.findall(rf"^\*\*{re.escape(ten)}:\*\* (.+)$", s, re.M)
    can(len(x) == 1 or (not x and not bat_buoc), f"cần đúng một dòng '**{ten}:**', đang có {len(x)}")
    return x[0].strip() if x else None


def ds_dong(s, dau):
    """Các dòng danh sách ngay sau dòng khớp `dau`."""
    m = re.search(rf"^{dau}$\n+((?:(?:-|\d+\.) .+\n?)+)", s, re.M)
    can(m, f"thiếu danh sách sau '{dau}'")
    return m, [re.sub(r"^(-|\d+\.) ", "", x).strip() for x in m[m.lastindex].strip().split("\n")]


def bang(s, *cot):
    """Bảng đầu tiên trong đoạn. Có `cot` thì tên cột phải đúng như vậy."""
    d = [x for x in s.split("\n") if x.startswith("|")]
    can(len(d) >= 3, "thiếu bảng")
    o = [[c.strip() for c in x.strip().strip("|").split("|")] for x in d]
    can(not cot or o[0] == list(cot), f"bảng cần các cột {' | '.join(cot)}; đang là {' | '.join(o[0])}")
    for r in o[2:]: can(len(r) == len(o[0]), f"dòng bảng sai số cột: {' | '.join(r)}")
    return o[0], o[2:]


def so(x):
    can(re.fullmatch(r"\d+", x), f"cần số nguyên, đang là '{x}'")
    return int(x)


def tuoi(x):
    m = re.fullmatch(r"(\d+)–(\d+)(?: tuổi)?", x)
    can(m, f"tuổi cần dạng 6–7, đang là '{x}'")
    return int(m[1]), int(m[2])


def link(x):
    m = re.fullmatch(r"\[(.+)\]\((https?://\S+)\)", x)
    can(m, f"cần dạng [tên](link), đang là '{x}'")
    return m[1], m[2]


MUC_NGUON = {"Theo khóa": "khoa", "Theo hướng dẫn": "huong_dan", "AI soạn là chính": "ai"}
COT_THE = ("Câu hỏi", "Thế cờ", "Đáp án", "Ô tô màu", "Nước đúng", "Tên đòn")


def doc_buoi(tieu_de, s, chang):
    m = re.fullmatch(r"Buổi (\d+)\. (.+)", tieu_de)
    can(m, f"đề mục cần dạng 'Buổi 1. Tên', đang là '{tieu_de}'")
    b = {"so": int(m[1]), "chang": chang, "ten": m[2]}
    try:
        b["muc_tieu"], b["khoi_dong"] = truong(s, "Mục tiêu"), truong(s, "Khởi động")
        b["bai_moi"] = ds_dong(s, r"\*\*Bài mới:\*\*")[1]
        l, lam = ds_dong(s, r"\*\*Luyện tập: (.+)\*\*")
        b["luyen"] = {"ten": l[1], "lam": lam}
        b["xem_lai"] = truong(s, "Xem lại")
        do, viec = truong(s, "Câu đố về nhà", False), truong(s, "Việc về nhà", False)
        can(bool(do) != bool(viec), "cần đúng một dòng '**Câu đố về nhà:**' hoặc '**Việc về nhà:**'")
        b.update({"cau_do": do} if do else {"viec_ve_nha": viec})
        for k, t in (("hay_nham", "Hay nhầm"), ("xong_khi", "Xong khi")): b[k] = truong(s, t)
        b["the_co"] = []
        if re.search(r"^\|", s, re.M):
            for hoi, fen, dap, o, nuoc, dang in bang(s, *COT_THE)[1]:
                t = {"hoi": hoi, "fen": fen.strip("`"), "dap": dap, "o": o.split()}
                if dang: t["dang"] = dang
                if nuoc: t["nuoc"] = nuoc
                b["the_co"].append(t)
        loai = truong(s, "Loại buổi", False)
        can(loai in (None, "Kiểm tra"), f"Loại buổi chỉ nhận 'Kiểm tra', đang là '{loai}'")
        if loai: b["kiem_tra"] = True
        # D-138: nguồn của từng buổi và cách làm theo nhóm tuổi; giáo án cũ chưa có thì bỏ qua.
        ng = truong(s, "Nguồn buổi", False)
        if ng:
            can(ng.startswith("Theo ") or ng.startswith("AI soạn"), "'Nguồn buổi' phải bắt đầu bằng 'Theo ' hoặc 'AI soạn'")
            b["nguon_buoi"] = {"chu": re.sub(r"\[([^\]]+)\]\(https?://[^\s)]+\)", r"\1", ng), "link": [{"ten": a, "link": u} for a, u in re.findall(r"\[([^\]]+)\]\((https?://[^\s)]+)\)", ng)]}
            can(ng.startswith("AI soạn") or b["nguon_buoi"]["link"], "'Nguồn buổi' ghi 'Theo ' thì phải có link")
        if "**Theo tuổi:**" in s:
            b["theo_tuoi"] = []
            for x in ds_dong(s, r"\*\*Theo tuổi:\*\*")[1]:
                m = re.fullmatch(r"(\d+–\d+) tuổi: (.+)", x); can(m, f"'Theo tuổi' cần dạng '- 6–8 tuổi: ...', đang là '{x}'")
                tu, den = tuoi(m[1]); b["theo_tuoi"].append({"tu": tu, "den": den, "lam": m[2]})
    except Sai as e: raise Sai(f"Buổi {b['so']}: {e}")
    return b


def doc_hoat_dong(s, ma_ten):
    d, than = dau_file(s)
    ma_hd, bien_the, ma, ten, khung, tt, ai = lay(d, "ma_hd", "bien_the", "giao_an", "ten", "khung_trang_thai", "trang_thai", "nguoi_soan")
    can(ma_hd == ma_ten, f"mã trong file ({ma_hd}) khác mã ở tên file ({ma_ten})")
    can(bien_the in BT and BT[bien_the]["ma_hd"] == ma_hd, f"biến thể {bien_the} không thuộc {ma_hd} trong kho")
    p = phan(than, 2)
    tq = muc(p, "Tổng quan")
    g = {"ma": ma, "bien_the": bien_the, "ten": ten, "tong_quan": {
        "la_gi": truong(tq, "Là gì"), "lich_su": truong(tq, "Lịch sử"), "vi_sao": truong(tq, "Vì sao nên chơi"),
        "dung_cu": [{"kieu": a, "can": b, "choi_voi": c} for a, b, c in bang(tq, "Dụng cụ", "Cần gì", "Chơi với ai")[1]]}}
    tg = phan(muc(p, "Thời gian"), 3)
    cot, dong = bang(muc(tg, "Một buổi gồm"))
    can(cot[0] == "Phần", "bảng 'Một buổi gồm' cần cột đầu là Phần")
    g["khung_buoi"] = [{"phan": r[0], "phut": {c.replace(" tuổi", ""): so(x) for c, x in zip(cot[1:], r[1:])}} for r in dong]
    g["thoi_gian"] = []
    for t, a, b, c, e, f, gc in bang(muc(tg, "Theo tuổi"), "Tuổi", "Phút một buổi", "Phút ít nhất", "Tuần mỗi chặng", "Buổi học mỗi tuần", "Buổi chơi mỗi tuần", "Ghi chú")[1]:
        tu, den = tuoi(t)
        g["thoi_gian"].append({"tu": tu, "den": den, "phut": so(a), "phut_it_nhat": so(b), "tuan_moi_chang": so(c), "buoi_hoc_tuan": so(e), "buoi_choi_tuan": so(f), "ghi_chu": gc})
    g["qua_som"] = truong(muc(p, "Thời gian"), "Qua sớm")
    g["chang"], g["buoi"] = [], []
    for t, n in p:
        m = re.fullmatch(r"Chặng (\d+)\. (.+)", t)
        if not m: continue
        q = phan(n, 3); c = int(m[1])
        ds = [doc_buoi(a, b, c) for a, b in q[1:]]
        can(ds, f"Chặng {c} chưa có buổi nào")
        g["chang"].append({"so": c, "ten": m[2], "giai_doan": truong(q[0][1], "Giai đoạn trong kho").strip("`"), "muc_tieu": truong(q[0][1], "Mục tiêu"),
                           "buoi": [ds[0]["so"], ds[-1]["so"]], "buoi_choi": truong(q[0][1], "Buổi chơi")})
        if truong(q[0][1], "Xong chặng khi", False): g["chang"][-1]["xong_khi"] = truong(q[0][1], "Xong chặng khi")
        g["buoi"] += ds
    ng = phan(muc(p, "Nguồn"), 3)
    VAI = {"Khóa chính": "chinh", "Đối chiếu": "doi_chieu"}
    g["khoa_hoc"] = []
    for a, v, l in bang(muc(ng, "Khóa học"), "Khóa", "Vai trò", "Lấy gì")[1]:
        can(v in VAI, f"vai trò khóa học cần là {' hoặc '.join(VAI)}, đang là '{v}'")
        n, u = link(a); g["khoa_hoc"].append({"ten": n, "vai_tro": VAI[v], "link": u, "lay_gi": l})
    g["nguon_khac"] = [dict(zip(("ten", "link"), link(x[2:].strip()))) for x in muc(ng, "Nguồn khác").split("\n") if x.startswith("- ")]
    g.update(ai_soan=truong(muc(p, "Nguồn"), "Phần AI soạn"), nguoi_soan=ai, khung_trang_thai=khung, trang_thai=tt)
    at = [n for t, n in p if t == "An toàn"]
    can(len(at) <= 1, "chỉ được một mục 'An toàn'")
    if at:
        a = phan(at[0], 3)
        g["an_toan"] = {"luon_nho": ds_muc(muc(a, "Luôn nhớ")), "dung_khi": ds_muc(muc(a, "Dừng lại khi"))}
        if truong(a[0][1], "Ghi chú", False): g["an_toan"]["ghi_chu"] = truong(a[0][1], "Ghi chú")
    if truong(muc(p, "Nguồn"), "Kiểm nguồn", False): g["kiem_nguon"] = truong(muc(p, "Nguồn"), "Kiểm nguồn")
    mn, cd = truong(muc(p, "Nguồn"), "Mức nguồn", False), "**Chưa đủ tốt:**" in muc(p, "Nguồn")
    if mn:
        can(mn in MUC_NGUON, f"'Mức nguồn' cần là {', '.join(MUC_NGUON)}; đang là '{mn}'"); g["muc_nguon"] = MUC_NGUON[mn]
        can(all("nguon_buoi" in b and [(x["tu"], x["den"]) for x in b.get("theo_tuoi", [])] == [(t["tu"], t["den"]) for t in g["thoi_gian"]] for b in g["buoi"]),
            "giáo án có 'Mức nguồn' thì mọi buổi phải có 'Nguồn buổi' và 'Theo tuổi' đủ các nhóm tuổi")
    if cd: g["chua_du_tot"] = ds_dong(muc(p, "Nguồn"), r"\*\*Chưa đủ tốt:\*\*")[1]
    biet = {"", "Tổng quan", "An toàn", "Thời gian", "Nguồn"}
    la = [t for t, _ in p if t not in biet and not t.startswith("Chặng ")]
    can(not la, f"đề mục lạ: {', '.join(la)}")
    return g


def thap_phan(x):
    can(re.fullmatch(r"-?\d+(,\d+)?", x), f"cần số, đang là '{x}'")
    return float(x.replace(",", ".")) if "," in x else int(x)


def tuoi_1(x):
    return (int(x),) * 2 if re.fullmatch(r"\d+", x) else tuoi(x)


def ds_muc(s):
    return [re.sub(r"^(-|\d+\.) ", "", x).strip() for x in s.split("\n") if re.match(r"(-|\d+\.) ", x)]


def doc_bai_test(s, ma_ten):
    d, than = dau_file(s)
    ma, ten, cach, hd, chac, ai, tt = lay(d, "ma", "ten", "loai", "hoat_dong", "do_chac", "nguoi_soan", "trang_thai")
    can(ma == ma_ten, f"mã trong file ({ma}) khác mã ở tên file ({ma_ten})")
    can(cach in CACH, f"loai cần là một trong {', '.join(CACH)}; đang là '{cach}'")
    hd = [x.strip() for x in hd.split(",")]
    for h in hd: can(h in TEN_HD, f"hoạt động {h} không có trong kho")
    p = phan(than, 2)
    dau = p[0][1]
    diem = {}
    if cach != "mo_ta":
        for k, v in bang(muc(p, "Điểm tối đa"), "Kỹ năng", "Điểm")[1]:
            m = re.match(r"`([A-Z]+-\d+)`", k); can(m and (m[1] in CMP or m[1] in YT), f"không rõ mã kỹ năng: {k}")
            diem[m[1]] = so(v)
    t = {"ma": ma, "ten": ten, "cach": cach, "hoat_dong": hd, "cach_lam": truong(dau, "Cách làm"), "diem_toi_da": diem, "ai_cham": truong(dau, "Ai chấm"),
         "do_chac": chac, "luu_y": truong(dau, "Lưu ý", False) or ""}
    if cach == "bai_do":
        t["don_vi"] = truong(dau, "Đơn vị")
        tot = truong(dau, "Kết quả tốt hơn khi"); can(tot in ("cao hơn", "thấp hơn"), "dòng 'Kết quả tốt hơn khi' chỉ nhận 'cao hơn' hoặc 'thấp hơn'")
        t["thap_hon_tot"] = tot == "thấp hơn"
        NB = " (đề xuất nội bộ)"
        t["moc_theo_tuoi"] = [dict(zip(("tu", "den"), tuoi_1(r[0].removesuffix(NB))), moc=[thap_phan(x) for x in r[1:]], **({"noi_bo": True} if r[0].endswith(NB) else {}))
                              for r in bang(muc(p, "Mốc theo tuổi"), "Tuổi", "2 điểm", "3 điểm", "4 điểm", "5 điểm")[1]]
        for m in t["moc_theo_tuoi"]: can(m["moc"] == sorted(m["moc"], reverse=t["thap_hon_tot"]), f"mốc {m['tu']}–{m['den']} tuổi không theo thứ tự")
    elif cach in ("danh_sach", "quan_sat"):
        t["viec"] = []
        for x, n in phan(muc(p, "Việc theo tuổi"), 3)[1:]:
            tu, den = tuoi(x); v = ds_muc(n); BB = " (bắt buộc)"
            can(v, f"{x}: chưa có việc nào")
            t["viec"].append({"tu": tu, "den": den, "viec": [y.removesuffix(BB) for y in v], "bat_buoc": [i for i, y in enumerate(v) if y.endswith(BB)]})
    elif cach == "san_pham":
        t["tieu_chi"] = ds_muc(muc(p, "Tiêu chí chấm")); can(t["tieu_chi"], "chưa có tiêu chí nào")
        t["yeu_cau_tuoi"] = [dict(zip(("tu", "den"), tuoi_1(a)), muc_3=b) for a, b in bang(muc(p, "Mức 3 theo tuổi"), "Tuổi", "Mức 3 là")[1]]
    else:
        t["tu"], t["den"] = tuoi_1(truong(dau, "Tuổi"))
        if cach == "thoi_quen": t["don_vi"], t["can_trong_4_tuan"] = truong(dau, "Đếm gì"), so(truong(dau, "Cần có trong 4 tuần"))
        else: t["cau_hoi"] = ds_muc(muc(p, "Câu hỏi")); can(t["cau_hoi"], "chưa có câu hỏi nào")
    nguon = ds_muc(muc(p, "Nguồn")); can(nguon, "chưa có nguồn")
    t["nguon"] = [dict(zip(("ten", "link"), link(x))) if x.startswith("[") else {"ten": x} for x in nguon]
    t.update(nguoi_soan=ai, trang_thai=tt)
    return t


# ---------- sinh ----------
def bang_md(cot, dong):
    return "\n".join(["| " + " | ".join(cot) + " |", "|" + "---|" * len(cot)] + ["| " + " | ".join(str(c) for c in r) + " |" for r in dong])


def tu_kho(ma_hd, bien_the, tests):
    h, b = next(x for x in HD if x["code"] == ma_hd), BT[bien_the]
    VT = {"primary": "Rèn chính", "supporting": "Hỗ trợ", "suggested": "Gợi ý thêm"}
    tu, den = b.get("tuoi_tu") or h.get("tuoi_phu_hop_tu") or h["age_min"], b.get("tuoi_den") or h.get("tuoi_phu_hop_den") or 18
    o = [DAU, "## Thông tin trong kho", "", bang_md(("Mục", "Nội dung"), [
        ("Hoạt động", f"`{ma_hd}` {h['name']}"), ("Biến thể", f"`{bien_the}` {b['ten']}"), ("Tuổi Phù Hợp", f"{tu}–{den}"),
        ("Dụng cụ", h["equipment"] or ""), ("Bài test", ", ".join(f"[{t['ma']} {t['ten']}]({'../assessment/' + f})" if f else f"{t['ma']} {t['ten']}" for t, f in tests))]), "",
        "**Mục Tiêu Phát Triển**", "", bang_md(("Vai trò", "Mã", "Mục tiêu", "Yếu tố"), [
            (VT[l["vai_tro"]], f"`{l['ma_target']}`", TARGET[l["ma_target"]]["ten"], f"{TARGET[l['ma_target']]['yeu_to']} {YT[TARGET[l['ma_target']]['yeu_to']]['name']}")
            for v in VT for l in NOI if l["ma_hd"] == ma_hd and l["vai_tro"] == v]), CUOI]
    return "\n".join(o)


def muc_luc_act(ga, test_hd):
    co = {}
    for f, g in ga.items(): co.setdefault(BT[g["bien_the"]]["ma_hd"], []).append((f, g))
    ten = lambda m: f"{m} {TEN_HD[m]}" + "".join(f" · [{g['ten']}]({f.name})" for f, g in co.get(m, []))
    TT = {"nhap": "nháp", "da_duyet": "đã duyệt"}
    o = ["<!-- File do ai-data-gen/activity-to-json.py sinh ra. Không sửa tay. -->", "# Mục lục hoạt động", "",
         f"{len(HD)} hoạt động, {len(ga)} đã có file riêng. Hoạt động chưa có file riêng: thông tin ở `human-review-table/cau-truc-bang-03-hoat-dong.xlsx`.", "",
         "## Hoạt động đã có file", "", bang_md(("Mã", "File", "Số buổi", "Khung, thời gian", "Lời hướng dẫn"), [
             (BT[g["bien_the"]]["ma_hd"], f"[{g['ten']}]({f.name})", len(g["buoi"]), TT.get(g["khung_trang_thai"], g["khung_trang_thai"]), TT.get(g["trang_thai"], g["trang_thai"])) for f, g in ga.items()]), "",
         "## Tra theo yếu tố", "", "Chỉ ghi hoạt động **rèn chính** yếu tố đó. Một hoạt động có thể nằm ở nhiều dòng.", ""]
    chinh = {}
    for l in NOI:
        if l["vai_tro"] == "primary" and l["ma_hd"] in TEN_HD: chinh.setdefault(TARGET[l["ma_target"]]["yeu_to"], set()).add(l["ma_hd"])
    for c in TC:
        yt = [y for y in YT.values() if y["core"].split(" ")[0] == c["code"]]
        can(yt, f"trụ cột {c['code']} không có yếu tố nào")
        o += [f"### {c['code']} {c['name']}", "", bang_md(("Yếu tố", "Hoạt động rèn chính"), [(f"{y['code']} {y['name']}", "<br>".join(ten(m) for m in sorted(chinh.get(y["code"], []))) or "Chưa có") for y in yt]), ""]
    o += ["## Tra theo mã", "", bang_md(("Mã", "Hoạt động", "Bài test"), [(h["code"], ten(h["code"])[len(h["code"]) + 1:], ", ".join(test_hd.get(h["code"], []))) for h in sorted(HD, key=lambda x: x["code"])]), ""]
    return "\n".join(o)


def muc_luc_asm(tests, file_test):
    ds = sorted(tests, key=lambda t: int(t["ma"][1:]))
    return "\n".join(["<!-- File do ai-data-gen/activity-to-json.py sinh ra. Không sửa tay. -->", "# Mục lục bài test", "",
        f"{len(ds)} bài test" + ("" if len(file_test) == len(ds) else f", {len(file_test)} đã có file riêng. Bài chưa có file riêng: nội dung ở `ai-data-gen/knowledge.bai_test.v1.json`") + ". Cách chấm: `agent-design-document/algo.cham-diem-theo-dai.md`.", "",
        bang_md(("Mã", "Bài test", "Loại", "Dùng cho hoạt động"), [(t["ma"], f"[{t['ten']}]({file_test[t['ma']]})" if t["ma"] in file_test else t["ten"], CACH[t["cach"]], "<br>".join(f"{h} {TEN_HD.get(h, '')}".strip() for h in t["hoat_dong"])) for t in ds]), ""])


def main():
    ghi, loi, ra = "--write" in sys.argv, [], {}
    tests, file_test = doc("bai_test.v1"), {}
    vt = {t["ma"]: i for i, t in enumerate(tests)}
    for f in sorted(ASM.glob("ASM.T*.md")):
        try:
            m = re.fullmatch(r"ASM\.(T\d+)\.[a-z0-9-]+\.md", f.name); can(m, "tên file cần dạng ASM.T51.ten-khong-dau.md")
            t = doc_bai_test(f.read_text(encoding="utf-8"), m[1]); can(t["ma"] not in file_test, "trùng mã bài test")
            file_test[t["ma"]] = f.name
            if t["ma"] not in vt: tests.append(t)
            elif tests[vt[t["ma"]]] != t: tests[vt[t["ma"]]] = t
        except Sai as e: loi.append(f"{f.name}: {e}")
    for t in tests:
        if t["ma"] not in file_test: loi.append(f"{t['ma']}: có trong kho chung nhưng thiếu file ở assessment/. Muốn ngừng dùng bài này thì hỏi chủ sản phẩm, xóa cả hai chỗ")
    test_hd = {}
    for t in tests:
        for h in t["hoat_dong"]: test_hd.setdefault(h, []).append(t["ma"])
    ga = {}
    for f in sorted(x for x in ACT.glob("*.md") if x.name != "ACT.muc-luc.md"):
        try:
            m = re.fullmatch(r"ACT\.(HD\d\d-\d\d)\.[a-z0-9-]+\.md", f.name); can(m, "tên file cần dạng ACT.HD02-03.ten-khong-dau.md")
            s = f.read_text(encoding="utf-8")
            can(s.count(DAU) == 1 and s.count(CUOI) == 1, "thiếu khối 'Từ kho'")
            g = doc_hoat_dong(s[:s.index(DAU)] + s[s.index(CUOI) + len(CUOI):], m[1])
            can(all(g["ma"] != x["ma"] and g["bien_the"] != x["bien_the"] for x in ga.values()), "trùng mã giáo án hoặc biến thể với file khác")
            khoi = tu_kho(m[1], g["bien_the"], [(t, file_test.get(t["ma"])) for t in tests if m[1] in t["hoat_dong"]])
            ra[f] = s[:s.index(DAU)] + khoi + s[s.index(CUOI) + len(CUOI):]
            ra[ACT / "ai-data-gen" / f"{f.stem}.json"] = json.dumps(g, ensure_ascii=False, indent=1) + "\n"
            ga[f] = g
        except Sai as e: loi.append(f"{f.name}: {e}")
    for j in sorted((ACT / "ai-data-gen").glob("*.json")):
        if not (ACT / f"{j.stem}.md").exists(): loi.append(f"ai-data-gen/{j.name}: không còn file .md cùng tên, xóa file này")
    if loi:
        for x in loi: print("LỖI", x)
        sys.exit(1)
    ra[K / "knowledge.bai_test.v1.json"] = "[\n" + ",\n".join(json.dumps(t, ensure_ascii=False) for t in tests) + "\n]\n"
    ra[ACT / "ACT.muc-luc.md"], ra[ASM / "ASM.muc-luc.md"] = muc_luc_act(ga, test_hd), muc_luc_asm(tests, file_test)
    lech = [f for f, s in ra.items() if not f.exists() or f.read_text(encoding="utf-8") != s]
    for f in lech:
        if ghi: f.write_text(ra[f], encoding="utf-8", newline="\n")
        print("đã ghi" if ghi else "LỆCH", f.relative_to(K.parent))
    print(f"{len(ga)} hoạt động, {len(file_test)} bài test có file riêng; " + ("đã khớp" if ghi or not lech else "chạy activity-to-json.py --write"))
    sys.exit(bool(lech and not ghi))


if __name__ == "__main__": main()
