// 문찬희 자기소개 — 움직임 켜기와 상세 창
(() => {
  "use strict";
  const SHOWN = 0.42;        // 그림이 이만큼 보이면 시작
  const REPLAY_REST = 900;   // 다시 돌기 전 최소 쉬는 시간(ms)
  const REST_CHECK = 600;    // 움직임이 멎었는지 다시 볼 때까지(ms)
  const LIT_LINE = 0.78;     // 글이 밝아지기 시작하는 화면 높이
  const LIT_SPAN = 0.42;     // 다 밝아질 때까지 내리는 거리(화면 높이 비율)
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* 이름을 글자로 나눈다. 읽어 주는 프로그램은 h1 의 aria-label 을 읽는다 */
  let n = 0;
  $$(".hero h1 .ln").forEach((line) => {
    line.replaceChildren(...[...line.textContent].map((c) => {
      if (c === " ") return document.createTextNode(" ");
      const s = document.createElement("span");
      s.className = "ch"; s.textContent = c; s.style.setProperty("--i", n++);
      return s;
    }));
  });

  /* 말소리 막대 */
  const VOICE = [8, 14, 30, 52, 74, 60, 38, 22, 12, 34, 66, 92, 100, 78, 54, 30, 16, 10, 28, 58, 84, 70, 46, 24, 12, 20, 48, 76, 96, 82, 58, 36, 18, 10, 26, 44, 30, 14];
  $$("[data-wave]").forEach((w) => VOICE.forEach((v, i) => {
    const bar = document.createElement("i");
    bar.style.setProperty("--v", v / 100); bar.style.setProperty("--i", i); w.append(bar);
  }));

  /* 그림 이야기: 보이면 한 번, 마우스를 올리면 다시 */
  const running = (el) => el.getAnimations({ subtree: true }).some((a) => a.playState === "running" && !(a instanceof CSSTransition));
  const replay = (el) => {
    if (calm.matches) return;
    el.getAnimations({ subtree: true }).forEach((a) => { if (a instanceof CSSAnimation) { a.currentTime = 0; a.play(); } });
    el.classList.add("play"); el.dataset.last = String(performance.now());
  };
  const seen = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting && !e.target.classList.contains("play")) replay(e.target);
  }), { threshold: SHOWN });
  $$("[data-story]").forEach((s) => seen.observe(s));
  $$(".work").forEach((card) => card.addEventListener("pointerenter", (e) => {
    const pic = $("[data-story]", card);
    if (e.pointerType !== "mouse" || !pic || running(pic) || performance.now() - Number(pic.dataset.last || 0) < REPLAY_REST) return;
    replay(pic);
  }));

  /* 인쇄는 끝 장면으로 한다. 움직임을 CSS 로 없애면 인쇄를 마친 뒤 처음부터 다시 돈다 */
  addEventListener("beforeprint", () => document.getAnimations().forEach((a) => a.finish()));

  /* 상세 창: 카드가 커지며 열린다. 뒤로 가기·Esc·닫기·바깥 누르기로 닫힌다 */
  const works = Object.fromEntries($$(".detail").map((d) => {
    const id = d.id.slice(2), card = document.getElementById(id);
    return [id, { d, card, pic: $(".pic", card), home: $(".slot", card), room: $(".slot", d) }];
  }));
  let now = null;
  const morph = async (from, to, change) => {
    if (calm.matches || !document.startViewTransition) { change(); return; }
    from.classList.add("growing");
    const t = document.startViewTransition(() => { from.classList.remove("growing"); to.classList.add("growing"); change(); });
    /* 닫히는 중에 다른 카드를 누르면 앞 움직임은 버려진다. 그때 나는 알림은 오류가 아니다 */
    t.ready.catch(() => {});
    await t.finished.catch(() => {});
    to.classList.remove("growing");
  };
  const show = async (id, from) => {
    const w = works[id], was = now && works[now];
    now = id;
    await morph(from || w.card, w.d, () => {
      if (was) { was.home.append(was.pic); was.d.close(); }
      w.room.append(w.pic); w.d.showModal(); $(".text", w.d).scrollTop = 0; w.d.scrollTop = 0;
    });
    if (now === id) replay(w.pic);
  };
  const hide = async () => {
    if (!now) return;
    const w = works[now]; now = null;
    await morph(w.d, w.card, () => { w.home.append(w.pic); w.d.close(); });
    $(".open", w.card).focus({ preventScroll: true });
  };
  $$(".open").forEach((a) => a.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const id = a.closest(".work").id;
    history.pushState({ id }, ""); show(id);
  }));
  Object.values(works).forEach(({ d }) => {
    d.addEventListener("cancel", (e) => { e.preventDefault(); history.back(); });
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest(".close")) history.back(); });
    d.addEventListener("wheel", (e) => { if (!e.target.closest(".text")) e.preventDefault(); }, { passive: false });
    $("[data-next]", d)?.addEventListener("click", (e) => {
      const id = e.currentTarget.dataset.next;
      history.replaceState({ id }, ""); works[id].card.scrollIntoView({ block: "center", behavior: "instant" }); show(id, d);
    });
  });
  addEventListener("popstate", (e) => { e.state?.id ? show(e.state.id) : hide(); });

  /* 구역 바로가기: 주소를 바꾸지 않고 옮긴다(뒤로 가기는 상세 창 닫기에 쓴다) */
  $$('a[href^="#"]:not(.open)').forEach((a) => a.addEventListener("click", (e) => {
    const to = document.querySelector(a.getAttribute("href"));
    if (!to) return;
    e.preventDefault(); to.scrollIntoView();
    to.setAttribute("tabindex", "-1"); to.focus({ preventScroll: true });
  }));

  /* 머리 바탕, 낱말 밝히기 */
  const bar = $(".bar"), hero = $(".hero"), lit = $(".lit"), words = [];
  if (lit && !calm.matches) {
    const cut = (node) => node.replaceWith(...node.data.split(/(\s+)/).filter(Boolean).map((t) => {
      if (/^\s+$/.test(t)) return document.createTextNode(" ");
      const s = document.createElement("span"); s.className = "w"; s.textContent = t; words.push(s); return s;
    }));
    $$("p", lit).forEach((p) => [...p.childNodes].forEach((n) => (n.nodeType === Node.TEXT_NODE ? cut(n) : [...n.childNodes].forEach(cut))));
    lit.classList.add("by-scroll");
  }
  let waiting = false;
  const paint = () => {
    waiting = false;
    bar.classList.toggle("on", hero.getBoundingClientRect().bottom < bar.offsetHeight + 24);
    if (!words.length) return;
    const gone = (innerHeight * LIT_LINE - lit.getBoundingClientRect().top) / (innerHeight * LIT_SPAN);
    words.forEach((w, i) => w.classList.toggle("on", gone > i / words.length));
    $$("mark", lit).forEach((m) => m.classList.toggle("on", $(".w", m).classList.contains("on")));
  };
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(paint); } };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); paint();
  root.classList.add("ready");

  /* 상세 글에만 쓰인 글자의 글꼴 조각을 미리 받는다(창을 처음 열 때 글자가 바뀌어 보이지 않게).
     글꼴이 오면 화면을 다시 짜느라 멈칫하므로 움직임이 모두 멎은 뒤에 받는다 */
  const warm = () => {
    if (document.getAnimations().some((a) => a.playState === "running")) { setTimeout(warm, REST_CHECK); return; }
    const need = new Map();
    $$(".detail *").forEach((el) => {
      const own = [...el.childNodes].filter((c) => c.nodeType === Node.TEXT_NODE).map((c) => c.data.trim()).join("");
      if (!own) return;
      const s = getComputedStyle(el), font = `${s.fontWeight} 1em ${s.fontFamily.split(",")[0]}`;
      need.set(font, (need.get(font) || "") + own);
    });
    need.forEach((text, font) => document.fonts.load(font, text).catch(() => { /* 못 받으면 창을 열 때 다시 받는다 */ }));
  };
  /* 첫 화면을 다 받은 뒤에 받는 것: 아래쪽 사진과 글꼴 조각. 휴대폰 그림은 카드 밑에 숨어 시작해서
     사진을 브라우저에 맡기면 카드가 보인 뒤에야 받는다. 데이터 절약 모드에서는 필요할 때 받게 둔다 */
  if (!navigator.connection?.saveData) addEventListener("load", () => {
    $$('img[loading="lazy"]').forEach((i) => { i.loading = "eager"; });
    setTimeout(warm, REST_CHECK);
  }, { once: true });
})();
