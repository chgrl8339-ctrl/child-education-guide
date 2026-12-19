// 국내 장기체류 아동 교육권 보장을 위한 체류자격 부여 — 10개국어 웹 가이드
// 데이터: data-a.js (mn, vi, en, ru, ko), data-b.js (my, bn, th, km, tl)

var DATA = window.__DATA || {};
var LANG_ORDER = ["mn", "vi", "en", "ru", "ko", "my", "bn", "th", "km", "tl"];

function detectInitialLang() {
  // 서브패스(/child-education-guide/)에서도 동작하도록 마지막 경로 조각만 사용
  var path = window.location.pathname.split("/").pop().replace(/\.html$/, "");
  if (DATA[path]) return path;
  var params = new URLSearchParams(window.location.search);
  var q = params.get("lang");
  if (q && DATA[q]) return q;
  if (window.DEFAULT_LANG && DATA[window.DEFAULT_LANG]) return window.DEFAULT_LANG;
  return "mn";
}

var state = {
  lang: detectInitialLang(),
  tab: "overview",
  answers: {},
  docs: {},
  tips: {}
};

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function diagQuestions(t) {
  return [
    { id: "birth", type: "choice", text: t.qBirth.text, options: t.qBirth.options },
    { id: "stay", type: "choice", text: t.qStay.text, options: t.qStay.options },
    { id: "school", type: "choice", text: t.qSchool.text, options: t.qSchool.options },
    { id: "parents", type: "yesno", text: t.qParents },
    { id: "sibling", type: "yesno", text: t.qSibling }
  ];
}

function diagReady(qs) {
  return qs.every(function (q) { return state.answers[q.id] !== undefined; });
}

function computeResult(t) {
  var a = state.answers;
  // 국내 출생·6세 미만 입국 = 6년, 6세 이후 입국 = 7년
  var need = a.birth === "over6" ? 7 : 6;
  var stayOk = a.stay === "over7" || (a.stay === "6to7" && need === 6);
  var schoolOk = a.school === "enrolled" || a.school === "graduated";

  var key;
  if (!stayOk || !schoolOk) key = "none";
  else if (a.school === "enrolled") key = "d4";
  else key = "grad";

  var notes = [];
  if (key === "d4") notes.push(t.notes.d4Cond);
  if (key === "grad") notes.push(t.notes.gradPath);
  if (!stayOk) notes.push(t.notes.stayShort);
  if (!schoolOk) notes.push(t.notes.schoolNone);
  if (a.sibling === true) notes.push(t.notes.sibling);
  if (a.parents === false) notes.push(t.notes.parentExcluded);
  if (a.parents === true) notes.push(t.notes.parentFine);
  return { key: key, notes: notes };
}

var TAP_HINT = {"mn":"👇 Дарж дэлгэрэнгүй шалгана уу","ko":"👇 항목을 눌러서 확인하세요","en":"👇 Tap each tab to check","vi":"👇 Chạm từng mục để xem","ru":"👇 Нажмите на раздел, чтобы проверить","my":"👇 အသေးစိတ် ကြည့်ရန် နှိပ်ပါ","bn":"👇 দেখতে প্রতিটি ট্যাবে ট্যাপ করুন","uz":"👇 Tekshirish uchun boʻlimga bosing","ur":"👇 دیکھنے کے لیے ہر ٹیب پر ٹیپ کریں","th":"👇 แตะแต่ละหัวข้อเพื่อตรวจสอบ","km":"👇 ចុចលើផ្នែកនីមួយៗដើម្បីពិនិត្យ","tl":"👇 Pindutin ang bawat tab para tingnan"};
function render() {
  var t = DATA[state.lang] || DATA.mn;
  var app = document.getElementById("app");
  if (!app) return;

  var langButtons = LANG_ORDER.map(function (code) {
    var item = DATA[code];
    if (!item) return "";
    var active = state.lang === code ? "active" : "";
    return '<button class="lang-btn ' + active + '" data-lang="' + code + '">' + item.flag + " " + item.langName + "</button>";
  }).join("");

  var tabButtons = t.tabs.map(function (tab) {
    var active = state.tab === tab.id ? "active" : "";
    return '<button class="tab-btn ' + active + '" data-tab="' + tab.id + '">' + tab.label + "</button>";
  }).join("");

  var bodyHtml = "";

  if (state.tab === "overview") {
    var cards = t.cards.map(function (c) {
      return '<div class="info-card"><div class="info-head"><span>' + c.icon + "</span><strong>" + c.label + '</strong></div><div class="info-val">' + c.value + "</div></div>";
    }).join("");

    var periodItems = t.periodItems.map(function (p) { return "<li>" + p + "</li>"; }).join("");

    var groups = t.targetGroups.map(function (g, i) {
      var items = g.items.map(function (it) { return "<li>" + it + "</li>"; }).join("");
      var tone = i === 0 ? "blue" : "green";
      return '<div class="restrict-group ' + tone + '"><div class="restrict-head">' + g.title + '</div><ul class="restrict-list">' + items + "</ul></div>";
    }).join("");

    var childItems = t.childItems.map(function (c) { return "<li>" + c + "</li>"; }).join("");
    var parentItems = t.parentItems.map(function (p) { return "<li>" + p + "</li>"; }).join("");
    var applyItems = t.applyItems.map(function (p) { return "<li>" + p + "</li>"; }).join("");

    bodyHtml =
      '<div class="grid-cards">' + cards + "</div>" +
      '<div class="panel">' +
        "<h2>" + t.periodTitle + "</h2>" +
        '<p class="muted">' + t.periodIntro + "</p>" +
        '<ul class="plain-list">' + periodItems + "</ul>" +
        '<div class="warn-box">' + t.periodNote + "</div>" +
      "</div>" +
      '<div class="panel">' +
        "<h2>" + t.targetTitle + "</h2>" +
        groups +
        '<div class="tip-box">' + t.targetNote + "</div>" +
      "</div>" +
      '<div class="panel">' +
        "<h2>" + t.childTitle + "</h2>" +
        '<p class="muted">' + t.childIntro + "</p>" +
        '<ul class="plain-list child">' + childItems + "</ul>" +
      "</div>" +
      '<div class="panel sibling-panel">' +
        "<h2>" + t.siblingTitle + "</h2>" +
        '<p class="sib-text">' + t.siblingText + "</p>" +
      "</div>" +
      '<div class="panel">' +
        "<h2>" + t.parentTitle + "</h2>" +
        '<p class="muted">' + t.parentIntro + "</p>" +
        '<ul class="plain-list parent">' + parentItems + "</ul>" +
      "</div>" +
      '<div class="panel">' +
        "<h2>" + t.applyTitle + "</h2>" +
        '<ul class="plain-list apply">' + applyItems + "</ul>" +
      "</div>";
  } else if (state.tab === "diag") {
    var qs = diagQuestions(t);
    var qHtml = qs.map(function (q, qi) {
      var inner = "";
      if (q.type === "choice") {
        inner = q.options.map(function (o) {
          var sel = state.answers[q.id] === o.value ? "selected" : "";
          return '<button class="opt-btn ' + sel + '" data-q="' + q.id + '" data-val="' + o.value + '">' + o.label + "</button>";
        }).join("");
      } else {
        var val = state.answers[q.id];
        inner = '<div class="q-actions">' +
          '<button class="ans-btn yes ' + (val === true ? "selected" : "") + '" data-q="' + q.id + '" data-val="true">' + t.yesLabel + "</button>" +
          '<button class="ans-btn no ' + (val === false ? "selected" : "") + '" data-q="' + q.id + '" data-val="false">' + t.noLabel + "</button>" +
          "</div>";
      }
      return '<div class="q-card"><div class="q-text"><span class="q-num">' + (qi + 1) + "</span> " + q.text + '</div><div class="q-opts">' + inner + "</div></div>";
    }).join("");

    var answered = qs.filter(function (q) { return state.answers[q.id] !== undefined; }).length;
    var resultHtml = '<p class="muted progress-line">' + t.progressLabel + " " + answered + " / " + qs.length + "</p>";

    if (diagReady(qs)) {
      var res = computeResult(t);
      var r = t.results[res.key];
      var tone = res.key === "none" ? "warn" : "pass";
      var noteHtml = res.notes.map(function (n) { return '<p class="result-note">' + n + "</p>"; }).join("");
      resultHtml =
        '<div class="result-box ' + tone + '">' +
          "<h3>" + r.t + "</h3>" +
          "<p>" + r.d + "</p>" +
          noteHtml +
        "</div>";
    }

    bodyHtml =
      '<div class="panel">' +
        "<h2>" + t.diagTitle + "</h2>" +
        '<p class="muted">' + t.diagIntro + "</p>" +
        '<div class="q-list">' + qHtml + "</div>" +
        resultHtml +
      "</div>";
  } else if (state.tab === "docs") {
    var done = t.documents.filter(function (d) { return !!state.docs[d.id]; }).length;
    var docs = t.documents.map(function (d) {
      var checked = !!state.docs[d.id];
      var tipOpen = !!state.tips[d.id];
      return '<div class="doc-card ' + (checked ? "done" : "") + '">' +
        '<div class="doc-row">' +
          '<input type="checkbox" id="' + d.id + '" data-doc="' + d.id + '" ' + (checked ? "checked" : "") + " />" +
          '<label class="doc-title" for="' + d.id + '">' + d.title + "</label>" +
          '<button class="tip-toggle" data-tip="' + d.id + '">' + (tipOpen ? "▲" : "▼") + "</button>" +
        "</div>" +
        (tipOpen ? '<div class="doc-tip">' + d.tip + "</div>" : "") +
      "</div>";
    }).join("");

    bodyHtml =
      '<div class="panel">' +
        "<h2>" + t.docsTitle + "</h2>" +
        '<p class="muted">' + t.docsIntro + "</p>" +
        '<div class="doc-progress"><span>' + done + " / " + t.documents.length + " " + t.docsCounter + "</span>" +
          '<button class="reset-btn" id="doc-reset">' + t.docsReset + "</button></div>" +
        '<div class="doc-list">' + docs + "</div>" +
        '<div class="docs-note">' + t.docsNote + "</div>" +
      "</div>";
  }

  app.innerHTML =
    '<div class="topbar">' +
      '<a class="fb-badge" href="https://www.facebook.com/MonKoreaLaw" target="_blank" rel="noopener">' + t.badge + "</a>" +
      '<div class="lang-hint">Tap a flag to change language 👇</div>' +
      '<div class="lang-switch">' + langButtons + "</div>" +
    "</div>" +
    '<div class="hero"><h1>' + t.title + "</h1><p>" + t.subtitle + "</p></div>" +
    '<div class="tap-hint">' + (TAP_HINT[state.lang] || TAP_HINT.en) + '</div>' +
    '<div class="tabs">' + tabButtons + "</div>" +
    bodyHtml +
    '<div class="footer-cta">' +
      '<div class="footer-title">' + t.footerTitle + "</div>" +
      '<div class="footer-desc">' + t.footerDesc + "</div>" +
      '<div class="footer-lines"><div>' + t.callKr + "</div><div>" + t.callMn + "</div></div>" +
      '<a class="cta-btn" href="https://m.me/112705039476845" target="_blank" rel="noopener">' + t.fbBtn + "</a>" +
    "</div>";

  app.querySelectorAll("[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = btn.getAttribute("data-lang");
      if (DATA[next]) {
        state.lang = next;
        try { history.replaceState(null, "", next + ".html"); } catch (e) {}
        render();
        window.scrollTo(0, 0);
      }
    });
  });

  app.querySelectorAll("[data-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.tab = btn.getAttribute("data-tab");
      render();
    });
  });

  app.querySelectorAll("[data-q]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var q = btn.getAttribute("data-q");
      var raw = btn.getAttribute("data-val");
      if (raw === "true") state.answers[q] = true;
      else if (raw === "false") state.answers[q] = false;
      else state.answers[q] = raw;
      render();
    });
  });

  app.querySelectorAll("[data-doc]").forEach(function (chk) {
    chk.addEventListener("change", function () {
      var id = chk.getAttribute("data-doc");
      state.docs[id] = chk.checked;
      render();
    });
  });

  app.querySelectorAll("[data-tip]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-tip");
      state.tips[id] = !state.tips[id];
      render();
    });
  });

  var reset = document.getElementById("doc-reset");
  if (reset) {
    reset.addEventListener("click", function () {
      state.docs = {};
      state.tips = {};
      render();
    });
  }
}

render();
