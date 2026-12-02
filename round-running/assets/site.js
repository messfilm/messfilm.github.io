/* messfilm — 한국어/English 전환만 합니다.
   - 처음에는 브라우저 언어를 따릅니다(한국어가 아니면 영어).
   - 고른 언어는 이 브라우저에만 기억합니다(localStorage, 밖으로 보내지 않음).
   - 주소 끝에 ?lang=en 또는 #en 을 붙이면 그 언어로 엽니다.
   - JS가 없으면 한국어로 읽힙니다.
   <head> 안에서 defer 없이 불러 깜박임 없이 언어를 정합니다. */
(function () {
  var KEY = "messfilm.lang";
  var root = document.documentElement;

  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function norm(v) { return v === "en" || v === "ko" ? v : null; }

  function pick() {
    var q = null;
    try { q = norm(new URLSearchParams(location.search).get("lang")); } catch (e) {}
    if (q) return q;
    if (location.hash === "#en" || location.hash === "#ko") return location.hash.slice(1);
    var s = norm(stored());
    if (s) return s;
    var langs = navigator.languages || [navigator.language || "ko"];
    return /^ko\b/i.test(langs[0] || "") ? "ko" : "en";
  }

  function apply(lang) {
    root.setAttribute("data-lang", lang);
    root.lang = lang;
    var t = root.getAttribute("data-title-" + lang);
    if (t) document.title = t;
  }

  // 미리보기에서만 쓰는 화면 모드 고정(?theme=light|dark). 평소에는 기기 설정을 따릅니다.
  try {
    var th = new URLSearchParams(location.search).get("theme");
    if (th === "light" || th === "dark") root.setAttribute("data-theme", th);
  } catch (e) {}

  if (!root.getAttribute("data-title-ko")) root.setAttribute("data-title-ko", document.title);
  apply(pick());

  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("[data-set-lang]");
    if (!a) return;
    ev.preventDefault();
    var lang = a.getAttribute("data-set-lang");
    store(lang);
    apply(lang);
    if (location.hash === "#en" || location.hash === "#ko") {
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    }
  });
})();
