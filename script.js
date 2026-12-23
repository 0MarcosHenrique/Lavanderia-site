// ============================================================
// CONFIGURAÇÃO: edite só aqui quando tiver os dados reais.
// ============================================================
const CONFIG = {
  nome: "Lava Verde",                 // nome provisório
  whatsapp: "5500000000000",          // DDI + DDD + número, só dígitos (ex.: 5511999998888)
  mensagem: "Olá! Gostaria de um orçamento de lavanderia.",
  horario: "Seg a Sex: 8h às 18h · Sáb: 8h às 13h", // provisório (demonstração)
};

// Aplica a configuração no HTML
document.querySelectorAll("[data-brand]").forEach(el => (el.textContent = CONFIG.nome));
document.querySelectorAll("[data-hours]").forEach(el => (el.textContent = CONFIG.horario));
document.title = `${CONFIG.nome} | Lavanderia`;

// Numero valido = so digitos (10 a 15) e fora do padrao de exemplo (zeros). Sem numero autorizado
// o site fica em modo demonstrativo: os botoes nao abrem conversa com ninguem.
const waOk = /^\d{10,15}$/.test(CONFIG.whatsapp) && !/^\d{2}0{8,}/.test(CONFIG.whatsapp);
document.querySelectorAll("[data-whatsapp]").forEach(a => {
  if (!waOk) {
    a.title = "Demonstração: o número de WhatsApp ainda não foi configurado";
    return; // mantem href="#contato"
  }
  const msg = a.dataset.msg || CONFIG.mensagem;
  a.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  a.target = "_blank";
  a.rel = "noopener";
});

document.getElementById("year").textContent = new Date().getFullYear();

// Menu mobile
const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(a =>
  a.addEventListener("click", () => {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  })
);

// Relógio do display da máquina (conta regressiva em loop)
const timeEl = document.querySelector(".m-time");
if (timeEl) {
  let s = 42;
  setInterval(() => {
    s = s <= 0 ? 45 : s - 1;
    timeEl.textContent = "0:" + String(s).padStart(2, "0");
  }, 1000);
}

// ============================================================
// Motion de entrada (header + hero): roda uma unica vez
// ============================================================
(() => {
  const root = document.documentElement;
  const h1 = document.querySelector(".hero h1");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  const startMotion = () => root.classList.add("motion-start");

  // Divide um bloco de texto em linhas visuais (mede onde o navegador quebrou)
  function splitLines(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    const spans = words.map((w, i) => {
      const s = document.createElement("span");
      s.textContent = w;
      s.style.display = "inline";
      el.append(s);
      if (i < words.length - 1) el.append(" ");
      return s;
    });
    const lines = [];
    let top = null;
    spans.forEach((s, i) => {
      const t = Math.round(s.getBoundingClientRect().top);
      if (top === null || Math.abs(t - top) > 3) { lines.push([]); top = t; }
      lines[lines.length - 1].push(words[i]);
    });
    el.textContent = "";
    return lines.map(ws => {
      const line = document.createElement("span");
      line.className = "line";
      const inner = document.createElement("span");
      inner.className = "line__in";
      inner.textContent = ws.join(" ");
      line.append(inner);
      el.append(line);
      return inner;
    });
  }

  function run() {
    const parts = [".hero__lead", ".hero__tail"].map(s => h1.querySelector(s)).filter(Boolean);
    const originals = parts.map(p => p.innerHTML);
    const restore = () => parts.forEach((p, i) => { p.innerHTML = originals[i]; });
    try {
      const lines = parts.flatMap(p => splitLines(p));
      h1.dataset.motion = "ready";
      startMotion();
      const anims = lines.map((el, i) => el.animate(
        [{ transform: "translateY(150%)" }, { transform: "translateY(0)" }],
        { duration: 850, delay: 100 + i * 125, easing: EASE, fill: "backwards" }
      ));
      // ao terminar, devolve o texto original (volta a quebrar sozinho no resize)
      Promise.all(anims.map(a => a.finished)).then(restore, restore);
    } catch (e) {
      restore();
      h1.dataset.motion = "ready";
      startMotion();
    }
  }

  if (!h1 || reduce) {
    if (h1) h1.dataset.motion = "ready";
    startMotion();
  } else {
    // espera as fontes do titulo (o tamanho das linhas depende delas), com limite de 900ms
    const fonts = document.fonts && document.fonts.load
      ? Promise.all([
          document.fonts.load('800 1em "Barlow Condensed"'),
          document.fonts.load('600 1em "Barlow Condensed"'),
        ]).catch(() => {})
      : Promise.resolve();
    Promise.race([fonts, new Promise(r => setTimeout(r, 900))]).then(run, run);
  }
})();

// ============================================================
// Header: link da secao visivel fica sublinhado
// ============================================================
(() => {
  const pairs = [...document.querySelectorAll(".nav a[href^='#']")]
    .map(a => ({ a, sec: document.querySelector(a.getAttribute("href")) }))
    .filter(p => p.sec);
  if (!pairs.length || !("IntersectionObserver" in window)) return;

  const visible = new Set();
  const setActive = cur => pairs.forEach(({ a, sec }) => {
    const on = sec === cur;
    a.classList.toggle("is-active", on);
    if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    const cur = [...pairs].reverse().find(p => visible.has(p.sec));
    if (cur) setActive(cur.sec);
    else if (pairs[0].sec.getBoundingClientRect().top > innerHeight * 0.5) setActive(null);
  }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

  pairs.forEach(p => io.observe(p.sec));
})();

// ============================================================
// Revelacao ao rolar (secao de servicos): cada elemento entra uma unica vez
// ============================================================
(() => {
  const els = document.querySelectorAll("[data-reveal]");
  if (!els.length || !("IntersectionObserver" in window)) return;           // sem IO: tudo visivel
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // movimento reduzido: tudo visivel
  document.documentElement.classList.add("reveal-ready");
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      obs.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  els.forEach(el => io.observe(el));
})();

// ============================================================
// Como funciona: linha de progresso + circulos (executa uma unica vez)
// ============================================================
(() => {
  const sec = document.querySelector(".flow");
  const list = sec && sec.querySelector(".flow__steps");
  if (!list || !("IntersectionObserver" in window)) return;                  // sem IO: tudo visivel
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // movimento reduzido: tudo visivel
  const io = new IntersectionObserver((entries, obs) => {
    if (!entries.some(e => e.isIntersecting)) return;
    sec.classList.add("is-run");
    obs.disconnect();
  }, { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
  io.observe(list);
  document.documentElement.classList.add("flow-ready");
})();

// ============================================================
// FAQ: accordion com uma resposta aberta por vez
// ============================================================
(() => {
  const btns = [...document.querySelectorAll(".faq__btn")];
  if (!btns.length) return;
  const set = (btn, open) => {
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    document.getElementById(btn.getAttribute("aria-controls")).classList.toggle("is-open", open);
  };
  btns.forEach(b => {
    set(b, false);
    b.addEventListener("click", () => {
      const open = b.getAttribute("aria-expanded") !== "true";
      btns.forEach(o => set(o, o === b && open));
    });
  });
})();
