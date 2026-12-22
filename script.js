// ============================================================
// CONFIGURAÇÃO: edite só aqui quando tiver os dados reais.
// ============================================================
const CONFIG = {
  nome: "Lava Verde",                 // nome provisório
  whatsapp: "5500000000000",          // DDI + DDD + número, só dígitos (ex.: 5511999998888)
  mensagem: "Olá! Gostaria de um orçamento de lavanderia.",
  endereco: "Rua Exemplo, 123, Bairro, Cidade",
  horario: "Seg a Sex: 8h às 18h · Sáb: 8h às 13h",
  telefone: "(00) 00000-0000",
};

// Aplica a configuração no HTML
document.querySelectorAll("[data-brand]").forEach(el => (el.textContent = CONFIG.nome));
document.querySelectorAll("[data-address]").forEach(el => (el.textContent = CONFIG.endereco));
document.querySelectorAll("[data-hours]").forEach(el => (el.textContent = CONFIG.horario));
document.querySelectorAll("[data-phone]").forEach(el => (el.textContent = CONFIG.telefone));
document.title = `${CONFIG.nome} | Lavanderia`;

document.querySelectorAll("[data-whatsapp]").forEach(a => {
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
