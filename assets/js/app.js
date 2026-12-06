/* 파일명 규칙소 — 생성기 스크립트 (외부 라이브러리 없음, 모든 계산은 브라우저 안에서만) */
(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var RESERVED = /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i;
  var ILLEGAL = /[\\/:*?"<>|\u0000-\u001f]/g;

  var FOLDERS = {
    office: [
      ["00_공통", "공통 양식·로고·브랜드 가이드"],
      ["10_기획", "기획서·요구사항·일정"],
      ["20_회의", "회의록·공유 메모"],
      ["30_진행", "작업 중인 원본"],
      ["40_결과물", "확정·납품본"],
      ["50_외부공유", "외부 전달용 사본"],
      ["60_계약·정산", "계약서·견적·세금계산서"],
      ["70_증빙", "영수증·확인서"],
      ["80_참고자료", "리서치·벤치마킹"],
      ["90_보관", "종료·구버전 (읽기 전용)"]
    ],
    pm: [
      ["00_공통", "공통 양식·용어집"],
      ["10_기획", "기획서·로드맵"],
      ["20_리서치", "시장·사용자 조사"],
      ["30_회의록", "회의·결정 기록"],
      ["40_산출물", "요구사항·화면정의서"],
      ["50_이슈·리스크", "이슈 로그·리스크 관리"],
      ["60_외부협력", "파트너·외주 자료"],
      ["70_계약", "계약·발주 문서"],
      ["80_보고", "경영진 보고자료"],
      ["90_보관", "종료 프로젝트·구버전"]
    ],
    design: [
      ["00_공통", "브랜드·폰트·가이드"],
      ["10_브리프", "요청서·레퍼런스"],
      ["20_시안", "탐색·초안"],
      ["30_확정", "승인된 최종안"],
      ["40_소스", "작업 원본(psd·ai·fig)"],
      ["50_납품", "이미지·PDF 납품본"],
      ["60_에셋", "아이콘·이미지·모션"],
      ["70_피드백", "리뷰 캡처·수정 요청"],
      ["80_참고", "벤치마킹·무드보드"],
      ["90_보관", "이전 캠페인·구버전"]
    ],
    dev: [
      ["00_공통", "컨벤션·환경설정"],
      ["10_요구사항", "기능 정의·유저스토리"],
      ["20_설계", "아키텍처·API 명세"],
      ["30_개발", "작업 노트·샘플"],
      ["40_테스트", "테스트 케이스·결과"],
      ["50_배포", "릴리스 노트·배포본"],
      ["60_운영", "장애·모니터링 기록"],
      ["70_회의", "회의록·의사결정"],
      ["80_문서", "매뉴얼·가이드"],
      ["90_보관", "레거시·구버전"]
    ]
  };

  var BATCH_DOCS = ["minutes", "quote", "design", "contract", "report"];

  var BATCH_NOTES = {
    minutes: "회의록은 날짜만으로 충분합니다. 버전을 붙이면 같은 날 회의가 여러 개일 때만 v2를 씁니다.",
    quote: "견적서는 금액이 바뀔 때마다 v1.1, v1.2로 올립니다. 상태 표시는 생략해도 됩니다.",
    design: "시안 단계는 v0.9, 고객 승인 뒤 v1.0으로 올립니다.",
    contract: "체결본은 v1.0에 Final을 붙여 고정합니다. 이후 수정은 v1.1로 새로 시작합니다.",
    report: "보고서는 버전과 상태를 함께 두면 '어느 것이 공유된 판인지' 분명해집니다."
  };

  function el(id) { return document.getElementById(id); }

  function state() {
    var docSel = el("doctype");
    var opt = docSel.options[docSel.selectedIndex];
    var versionSel = el("version").value;
    var sep = $(".seg-btn.is-on[data-sep]").getAttribute("data-sep");
    var version = versionSel === "custom" ? el("version-custom").value : versionSel;
    return {
      projectRaw: el("project").value,
      project: cleanText(el("project").value).replace(/\s+/g, sep),
      doc: docSel.value,
      docKo: opt.getAttribute("data-ko"),
      docEn: opt.getAttribute("data-en"),
      docExt: opt.getAttribute("data-ext"),
      docStyle: $(".seg-btn.is-on[data-docstyle]").getAttribute("data-docstyle"),
      datefmt: el("datefmt").value,
      date: el("date").value,
      version: version === "none" ? "" : cleanText(version).replace(/\s+/g, sep),
      versionRaw: versionSel,
      status: el("status").value === "none" ? "" : el("status").value,
      sep: sep,
      initials: el("initials").value.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 4),
      ext: el("ext").value
    };
  }

  function cleanText(s) {
    return s.replace(ILLEGAL, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^[.\s]+|[.\s]+$/g, "");
  }

  function datePart(fmt, iso) {
    if (!iso) return "";
    var p = iso.split("-");
    if (p.length !== 3) return "";
    if (fmt === "YYYYMMDD") return p[0] + p[1] + p[2];
    if (fmt === "YYMMDD") return p[0].slice(2) + p[1] + p[2];
    if (fmt === "YYYY-MM-DD") return iso;
    return "";
  }

  function docLabel(st) {
    return st.docStyle === "en" ? st.docEn : st.docKo;
  }

  function extFor(st) {
    if (st.ext === "none") return "";
    if (st.ext === "auto") return st.docExt ? "." + st.docExt : "";
    return "." + st.ext;
  }

  function partsFor(st, overrides) {
    var o = overrides || {};
    var doc = o.doc || st.doc;
    var ko = o.docKo || st.docKo;
    var en = o.docEn || st.docEn;
    var datefmt = o.datefmt === undefined ? st.datefmt : o.datefmt;
    var version = o.version === undefined ? st.version : o.version;
    var status = o.status === undefined ? st.status : o.status;
    var list = [];
    var dp = datePart(datefmt, st.date);
    if (dp) list.push({ type: "date", text: dp });
    if (st.project) list.push({ type: "project", text: st.project });
    list.push({ type: "doc", text: st.docStyle === "en" ? en : ko });
    if (version) list.push({ type: "ver", text: version });
    if (status) list.push({ type: "status", text: status });
    if (st.initials) list.push({ type: "author", text: st.initials });
    return list;
  }

  function assemble(parts, sep, ext) {
    return parts.map(function (p) { return p.text; }).join(sep) + (ext || "");
  }

  function fileName(st) {
    return assemble(partsFor(st), st.sep, extFor(st));
  }

  function checkList(st, name) {
    var out = [];
    var len = name.length;
    if (len > 255) out.push({ lv: "bad", text: "파일명이 " + len + "자입니다. Windows·macOS 모두 255자를 넘으면 저장되지 않습니다." });
    else if (len > 50) out.push({ lv: "warn", text: "파일명이 " + len + "자입니다. 50자 안쪽으로 줄이면 목록에서 한눈에 읽힙니다." });
    else out.push({ lv: "ok", text: "파일명 " + len + "자 — 권장 범위(50자 이내)입니다." });

    var base = name.split(".")[0];
    if (RESERVED.test(base)) out.push({ lv: "bad", text: "‘" + base + "’는 Windows 예약어라 저장할 수 없습니다. 이름을 바꾸세요." });
    else out.push({ lv: "ok", text: "Windows 예약어(CON·PRN·AUX·NUL 등) 아님." });

    if (/  /.test(name) || /[.\s]$/.test(name)) out.push({ lv: "bad", text: "공백이 겹치거나 끝에 마침표·공백이 있습니다." });
    else out.push({ lv: "ok", text: "끝 공백·마침표 없음." });

    out.push({ lv: "ok", text: "구분자는 " + (st.sep === "_" ? "밑줄(_)" : "하이픈(-)") + " 한 종류만 사용합니다." });

    var extNow = extFor(st);
    if (extNow) {
      out.push({ lv: "ok", text: "확장자 " + extNow + " — " + (st.ext === "auto" ? st.docKo + " 기본값" : "직접 선택") + "." });
    }

    if (st.sep === "-" && st.datefmt === "YYYY-MM-DD") {
      out.push({ lv: "warn", text: "날짜의 하이픈과 구분자가 같아 ‘2026-12-06-프로젝트’처럼 구간이 헷갈립니다. 날짜를 YYYYMMDD로 바꾸는 편이 안전합니다." });
    }

    if (st.version && st.status && st.version.toUpperCase() === st.status.toUpperCase()) {
      out.push({ lv: "warn", text: "버전과 상태가 같은 낱말(" + st.version + ")입니다. 하나만 남기세요." });
    }

    var pathLen = 26 + st.project.length + name.length;
    if (pathLen > 260) out.push({ lv: "bad", text: "예상 전체 경로가 " + pathLen + "자로 Windows 기본 한도(260자)를 넘습니다. 폴더를 줄이세요." });
    else if (pathLen > 220) out.push({ lv: "warn", text: "예상 전체 경로가 " + pathLen + "자입니다. Windows 260자 한도에 가깝습니다." });

    if (st.docStyle === "ko" && st.docExt && !st.ext) {
      // no-op: 확장자 자동은 별도 경고 없음
    }
    return out;
  }

  function render() {
    var st = state();
    var parts = partsFor(st);
    var ext = extFor(st);
    var name = assemble(parts, st.sep, ext) || "프로젝트명을 입력하세요";

    var preview = el("file-preview");
    preview.innerHTML = "";
    if (!parts.length) {
      preview.textContent = name;
    } else {
      parts.forEach(function (p, i) {
        if (i > 0) {
          var s = document.createElement("span");
          s.className = "part-sep";
          s.textContent = st.sep;
          preview.appendChild(s);
        }
        var span = document.createElement("span");
        span.className = "part part-" + p.type;
        span.textContent = p.text;
        preview.appendChild(span);
      });
      if (ext) {
        var e = document.createElement("span");
        e.className = "part-ext";
        e.textContent = ext;
        preview.appendChild(e);
      }
    }

    el("len-pill").textContent = parts.length ? name.length + "자" : "—";
    el("formula").textContent = "날짜 · 프로젝트 · 문서종류 · 버전 · 상태 · 작성자 순서";

    var list = checkList(st, name);
    var ul = el("checks");
    ul.innerHTML = "";
    list.forEach(function (c) {
      var li = document.createElement("li");
      li.className = c.lv;
      var icon = c.lv === "ok" ? "check" : (c.lv === "warn" ? "alert" : "x");
      li.innerHTML = iconSvg(icon);
      var span = document.createElement("span");
      span.textContent = c.text;
      li.appendChild(span);
      ul.appendChild(li);
    });

    var pill = el("safe-pill");
    var bad = list.some(function (c) { return c.lv === "bad"; });
    var warn = list.some(function (c) { return c.lv === "warn"; });
    pill.className = "pill " + (bad ? "pill-bad" : warn ? "pill-warn" : "pill-ok");
    pill.innerHTML = iconSvg(bad ? "x" : warn ? "alert" : "check") +
      (bad ? "고칠 점이 있습니다" : warn ? "확인할 점 " + list.filter(function (c) { return c.lv === "warn"; }).length + "개" : "Windows·macOS 안전");

    var hint = el("project-hint");
    if (st.projectRaw !== st.project && st.projectRaw.trim() !== "") {
      hint.textContent = "공백과 쓸 수 없는 문자를 정리했습니다 → " + (st.project || "이름 없음");
      hint.className = "hint";
    } else {
      hint.textContent = "공백은 구분자로 바꾸고, 쓸 수 없는 문자는 자동으로 지웁니다.";
      hint.className = "hint";
    }

    renderBatch(st);
    renderConvention(st, name);
    return { st: st, name: name };
  }

  function iconSvg(kind) {
    if (kind === "check") return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.2 2.4 2.4 4.6-5"/></svg>';
    if (kind === "alert") return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.6 22 20.4H2Z"/><path d="M12 9.4v4.4"/><path d="M12 17.2h.01"/></svg>';
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/></svg>';
  }

  function copySvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>';
  }

  function docMeta(key) {
    return $$("#doctype option").map(function (o) {
      return { v: o.value, ko: o.getAttribute("data-ko"), en: o.getAttribute("data-en"), ext: o.getAttribute("data-ext") };
    }).filter(function (o) { return o.v === key; })[0];
  }

  function batchItems(st) {
    var items = [];
    items.push({ name: fileName(st), note: "지금 설정한 표준 파일명입니다." });
    BATCH_DOCS.forEach(function (key) {
      if (items.length >= 5) return;
      if (key === st.doc) return;
      var meta = docMeta(key);
      if (!meta) return;
      var over = { doc: key, docKo: meta.ko, docEn: meta.en };
      if (key === "minutes") { over.version = ""; over.status = ""; }
      if (key === "quote") { over.version = "v1.2"; over.status = ""; }
      if (key === "design") { over.version = "v0.9"; over.status = ""; }
      if (key === "contract") { over.version = "v1.0"; over.status = "Final"; }
      if (key === "report") { over.version = "v1.1"; over.status = ""; }
      var parts = partsFor(st, over);
      var ext;
      var e = st.ext;
      if (e === "none") ext = "";
      else if (e === "auto") ext = meta.ext ? "." + meta.ext : "";
      else ext = "." + e;
      items.push({ name: assemble(parts, st.sep, ext), note: BATCH_NOTES[key] });
    });
    return items;
  }

  function renderBatch(st) {
    var ul = el("batch-list");
    if (!ul) return;
    ul.innerHTML = "";
    batchItems(st).forEach(function (item) {
      var li = document.createElement("li");
      var div = document.createElement("div");
      var nm = document.createElement("span");
      nm.className = "name";
      nm.textContent = item.name;
      var why = document.createElement("span");
      why.className = "why";
      why.textContent = item.note;
      div.appendChild(nm);
      div.appendChild(why);
      li.appendChild(div);

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-ghost btn-sm btn-icon copy-one";
      btn.innerHTML = copySvg();
      btn.setAttribute("aria-label", item.name + " 복사");
      btn.addEventListener("click", function () { copyText(item.name, "파일명"); });
      li.appendChild(btn);
      ul.appendChild(li);
    });
  }

  function statusText(st) {
    if (!st.status) return "공유 중일 때만 Draft·Review·Final";
    return st.status + " (공유 중일 때만 표시)";
  }

  function renderConvention(st, name) {
    var view = el("conv-view");
    if (!view) return;
    var fmt = $(".tab.is-on[data-format]").getAttribute("data-format");
    var rows = [
      ["순서", "날짜 → 프로젝트 → 문서 종류 → 버전 → 상태 → 작성자", name],
      ["구분자", (st.sep === "_" ? "밑줄(_)" : "하이픈(-)") + " 한 종류만", "20261206" + st.sep + (st.project || "프로젝트")],
      ["날짜", st.datefmt === "none" ? "표시하지 않음" : st.datefmt + ", 맨 앞", datePart(st.datefmt, st.date) || "—"],
      ["문서 종류", (st.docStyle === "en" ? "영문 코드(" + st.docEn + ")" : "한글 표기") + " · 확장자 자동", docLabel(st) + (st.docExt ? "(" + "." + st.docExt + ")" : "")],
      ["버전", st.version ? (st.versionRaw === "v01" || st.versionRaw === "v02" ? "두 자리 일련번호(v01 → v02)" : "주.부 버전(v1.0 → v1.1 → v2.0)") : "표시하지 않음", st.version || "—"],
      ["상태", statusText(st), st.status || "—"],
      ["작성자", "이름 이니셜 2~4자, 대문자", st.initials || "—"],
      ["금지", "‘최종·진짜최종·수정2’, 공백, \\ / : * ? \" < > |, 끝 마침표", "—"],
      ["폴더", "00_공통 ~ 90_보관, 3단계 이내", "30_진행/"]
    ];
    if (fmt === "html") {
      var h = '<table style="border-collapse:collapse;width:100%;font-size:14px">\n' +
        '<caption style="text-align:left;font-weight:700;padding:6px 0">파일명 규칙 — ' + esc(st.project || "프로젝트") + "</caption>\n";
      rows.forEach(function (r, i) {
        var tag = i === 0 ? "th" : "td";
        h += "<tr>" + r.map(function (c) {
          return "<" + tag + ' style="border:1px solid #cfc9b8;padding:7px 10px;text-align:left' + (i === 0 ? ";background:#e8f1ed" : "") + '">' + esc(c) + "</" + tag + ">";
        }).join("") + "</tr>\n";
      });
      h += "</table>\n<p style=\"font-size:12px;color:#6b7280;margin-top:8px\">출처: 파일명 규칙소 (naming-rule)</p>";
      view.textContent = h;
    } else {
      var md = "# 파일명 규칙 — " + (st.project || "프로젝트") + "\n\n" +
        "| 항목 | 규칙 | 예시 |\n| --- | --- | --- |\n";
      rows.forEach(function (r) {
        md += "| " + r[0] + " | " + r[1].replace(/\|/g, "\\|") + " | `" + r[2].replace(/`/g, "") + "` |\n";
      });
      md += "\n예시\n";
      batchItems(st).slice(0, 3).forEach(function (it) {
        md += "- " + it.name + "\n";
      });
      md += "\n> 파일명 규칙소로 만든 규칙표입니다. 팀 위키·노션에 붙여 넣고 2주만 같이 써 보세요.\n";
      view.textContent = md;
    }
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ── 복사 ─────────────────────────────────────── */
  var toastTimer = null;
  function toast(msg) {
    var t = el("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 1800);
  }

  function copyText(text, label) {
    var done = function () { toast((label || "내용") + "이 복사되었습니다"); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text) ? done() : toast("복사하지 못했습니다. 직접 선택해 주세요."); });
    } else if (fallback(text)) {
      done();
    } else {
      toast("복사하지 못했습니다. 직접 선택해 주세요.");
    }
  }

  function fallback(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  /* ── 폴더 트리 ─────────────────────────────────── */
  function treeText(key) {
    var rows = FOLDERS[key] || FOLDERS.office;
    var lines = ["프로젝트명/"];
    rows.forEach(function (r, i) {
      var last = i === rows.length - 1;
      lines.push((last ? "└─ " : "├─ ") + r[0] + "/");
    });
    return lines.join("\n");
  }

  function treeWithNotes(key) {
    var rows = FOLDERS[key] || FOLDERS.office;
    var lines = ["프로젝트명/"];
    var width = 0;
    rows.forEach(function (r) { width = Math.max(width, r[0].length); });
    rows.forEach(function (r, i) {
      var last = i === rows.length - 1;
      var pad = new Array(width - r[0].length + 4).join(" ");
      lines.push((last ? "└─ " : "├─ ") + r[0] + "/" + pad + (last ? "" : "") + "  " + r[1]);
    });
    return lines.join("\n");
  }

  function renderTree(key) {
    var pre = el("tree-view");
    if (!pre) return;
    pre.textContent = treeWithNotes(key);
    pre.setAttribute("data-tree", key);
  }

  function currentTreeKey() {
    var on = $(".tab.is-on[data-tree]");
    return on ? on.getAttribute("data-tree") : "office";
  }

  /* ── 프리셋 ─────────────────────────────────── */
  var PRESETS = {
    pm: { doc: "plan", sep: "_", datefmt: "YYYYMMDD", version: "v1.0", status: "none", docstyle: "ko" },
    design: { doc: "design", sep: "_", datefmt: "YYYYMMDD", version: "v0.9", status: "none", docstyle: "en" },
    dev: { doc: "spec", sep: "-", datefmt: "YYYYMMDD", version: "v1.0", status: "none", docstyle: "en" },
    sales: { doc: "quote", sep: "_", datefmt: "YYYYMMDD", version: "v1.0", status: "none", docstyle: "ko" },
    finance: { doc: "budget", sep: "_", datefmt: "YYYYMMDD", version: "v1.0", status: "none", docstyle: "ko" },
    legal: { doc: "contract", sep: "_", datefmt: "YYYYMMDD", version: "v1.0", status: "Final", docstyle: "ko" }
  };

  function applyPreset(key) {
    var p = PRESETS[key];
    if (!p) return;
    el("doctype").value = p.doc;
    el("datefmt").value = p.datefmt;
    el("version").value = p.version;
    el("version-custom").classList.add("is-hidden");
    el("status").value = p.status;
    setSeg("[data-docstyle]", p.docstyle);
    setSeg("[data-sep]", p.sep);
    var ext = el("ext");
    if (ext) ext.value = "auto";
    render();
    toast("프리셋을 적용했습니다");
    var tool = el("tool");
    if (tool) tool.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function setSeg(sel, value) {
    $$(sel).forEach(function (b) {
      var on = b.getAttribute(sel === "[data-sep]" ? "data-sep" : "data-docstyle") === value;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  /* ── 초기화 ─────────────────────────────────── */
  function init() {
    if (!el("rule-form")) return;

    var dateInput = el("date");
    if (!dateInput.value) {
      var d = new Date();
      var mm = String(d.getMonth() + 1).padStart(2, "0");
      var dd = String(d.getDate()).padStart(2, "0");
      dateInput.value = d.getFullYear() + "-" + mm + "-" + dd;
    }

    el("rule-form").addEventListener("submit", function (e) { e.preventDefault(); });
    el("rule-form").addEventListener("input", render);
    el("rule-form").addEventListener("change", function (e) {
      if (e.target.id === "version" && e.target.value === "custom") {
        el("version-custom").classList.remove("is-hidden");
        el("version-custom").focus();
      } else if (e.target.id === "version") {
        el("version-custom").classList.add("is-hidden");
      }
      render();
    });

    $$("[data-docstyle]").forEach(function (b) {
      b.addEventListener("click", function () { setSeg("[data-docstyle]", b.getAttribute("data-docstyle")); render(); });
    });
    $$("[data-sep]").forEach(function (b) {
      b.addEventListener("click", function () { setSeg("[data-sep]", b.getAttribute("data-sep")); render(); });
    });

    el("initials").addEventListener("blur", function () {
      this.value = this.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 4);
      render();
    });

    el("copy-name").addEventListener("click", function () {
      var st = state();
      var name = fileName(st);
      if (!st.project) { toast("프로젝트명을 먼저 입력하세요"); el("project").focus(); return; }
      copyText(name, "파일명");
    });

    el("copy-batch").addEventListener("click", function () {
      var text = batchItems(state()).map(function (i) { return i.name; }).join("\n");
      copyText(text, "예시 5개");
    });

    el("copy-convention").addEventListener("click", function () {
      copyText(el("conv-view").textContent, "규칙표");
    });

    var treeCopy = el("copy-tree");
    if (treeCopy) treeCopy.addEventListener("click", function () { copyText(treeText(currentTreeKey()), "폴더 트리"); });
    var namesCopy = el("copy-names");
    if (namesCopy) namesCopy.addEventListener("click", function () {
      var rows = FOLDERS[currentTreeKey()] || FOLDERS.office;
      copyText(rows.map(function (r) { return r[0]; }).join("\n"), "폴더 이름 10개");
    });

    $$(".tab[data-tree]").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".tab[data-tree]").forEach(function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-selected", x === b ? "true" : "false"); });
        renderTree(b.getAttribute("data-tree"));
      });
    });

    $$(".tab[data-format]").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".tab[data-format]").forEach(function (x) { x.classList.toggle("is-on", x === b); });
        var st = state();
        renderConvention(st, fileName(st));
      });
    });

    $$("[data-preset]").forEach(function (b) {
      b.addEventListener("click", function () { applyPreset(b.getAttribute("data-preset")); });
    });

    // 주소 파라미터 (?preset=design&doc=quote&sep=-)
    try {
      var q = new URLSearchParams(location.search);
      var preset = q.get("preset");
      if (preset && PRESETS[preset]) {
        var p = PRESETS[preset];
        el("doctype").value = p.doc;
        el("datefmt").value = p.datefmt;
        el("version").value = p.version;
        el("status").value = p.status;
        setSeg("[data-docstyle]", p.docstyle);
        setSeg("[data-sep]", p.sep);
      } else {
        if (q.get("doc")) el("doctype").value = q.get("doc");
        if (q.get("sep") === "_" || q.get("sep") === "-") setSeg("[data-sep]", q.get("sep"));
        if (q.get("project")) el("project").value = q.get("project");
      }
    } catch (e) { /* URLSearchParams 미지원 환경은 기본값으로 */ }

    render();
    renderTree("office");

    // 헤더 그림자
    var head = $(".site-head");
    if (head) {
      var onScroll = function () { head.classList.toggle("is-stuck", window.scrollY > 8); };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    // 모바일 메뉴
    var toggle = $(".nav-toggle");
    var nav = $(".nav");
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      nav.addEventListener("click", function (e) {
        if (e.target.tagName === "A") { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
