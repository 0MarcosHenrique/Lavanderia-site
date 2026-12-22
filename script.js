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
document.title = `${CONFIG.nome} | Lavanderia com roupa limpa, cheirosa e no prazo`;

const waUrl = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(CONFIG.mensagem)}`;
document.querySelectorAll("[data-whatsapp]").forEach(a => {
  a.href = waUrl;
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
