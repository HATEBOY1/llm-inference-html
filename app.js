/* ===================== ДАННЫЕ ===================== */
const PLANETS = [
  { id: "mercury", emoji: "☿️", name: "Меркурий", short: "Самая близкая к Солнцу планета.",
    desc: "Самая маленькая планета Солнечной системы и самая близкая к Солнцу. Днём температура поднимается до +430°C, ночью падает до −180°C.",
    facts: [["Диаметр", "4 879 км"], ["Год", "88 дней"], ["Спутники", "0"]] },
  { id: "venus", emoji: "♀️", name: "Венера", short: "Самая горячая планета.",
    desc: "Планета с плотной атмосферой из CO₂ и облаками серной кислоты. Парниковый эффект делает её самой горячей — около +465°C.",
    facts: [["Диаметр", "12 104 км"], ["Год", "225 дней"], ["Спутники", "0"]] },
  { id: "earth", emoji: "🌍", name: "Земля", short: "Наш дом.",
    desc: "Единственная известная планета с жизнью. 71% поверхности покрыт водой, атмосфера богата кислородом.",
    facts: [["Диаметр", "12 742 км"], ["Год", "365.25 дней"], ["Спутники", "1"]] },
  { id: "mars", emoji: "🔴", name: "Марс", short: "Красная планета.",
    desc: "Названа в честь бога войны. Красный цвет обусловлен оксидом железа в грунте. Здесь находится самый высокий вулкан — Олимп (21 км).",
    facts: [["Диаметр", "6 779 км"], ["Год", "687 дней"], ["Спутники", "2"]] },
  { id: "jupiter", emoji: "🟠", name: "Юпитер", short: "Газовый гигант.",
    desc: "Крупнейшая планета Солнечной системы. Большое Красное Пятно — гигантский шторм, который бушует уже сотни лет.",
    facts: [["Диаметр", "139 820 км"], ["Год", "11.9 лет"], ["Спутники", "95+"]] },
  { id: "saturn", emoji: "🪐", name: "Сатурн", short: "Планета с кольцами.",
    desc: "Знаменит кольцами из льда и пыли. Средняя плотность меньше воды — Сатурн мог бы «плавать».",
    facts: [["Диаметр", "116 460 км"], ["Год", "29.5 лет"], ["Спутники", "146+"]] },
  { id: "uranus", emoji: "🔵", name: "Уран", short: "Ледяной гигант.",
    desc: "Вращается «лёжа на боку»: ось наклонена почти на 98°. Атмосфера из водорода, гелия и метана.",
    facts: [["Диаметр", "50 724 км"], ["Год", "84 года"], ["Спутники", "27"]] },
  { id: "neptune", emoji: "🔷", name: "Нептун", short: "Самая дальняя планета.",
    desc: "Самая ветреная планета: скорость ветров достигает 2 100 км/ч. Найдена расчётами, а не наблюдениями.",
    facts: [["Диаметр", "49 244 км"], ["Год", "165 лет"], ["Спутники", "14"]] },
];

/* ===================== КОНФИГ БЭКЕНДА ===================== */
// Адрес Python-бэкенда (FastAPI + GigaChat).
// В продакшене замените на относительный путь "/api/chat", если фронт и бэк на одном домене.
const API_BASE = "http://localhost:8000";
const CHAT_ENDPOINT = `${API_BASE}/api/chat`;

/* ===================== РЕНДЕР ===================== */
const grid = document.getElementById("planetsGrid");
grid.innerHTML = PLANETS.map(p => `
  <article class="planet-card" data-id="${p.id}">
    <span class="planet-emoji">${p.emoji}</span>
    <h3>${p.name}</h3>
    <p>${p.short}</p>
  </article>
`).join("");

/* ===================== МОДАЛКА ===================== */
const modal = document.getElementById("planetModal");
const modalBody = document.getElementById("modalBody");
let currentPlanet = null;

function openPlanet(id) {
  const p = PLANETS.find(x => x.id === id);
  if (!p) return;
  currentPlanet = p;
  modalBody.innerHTML = `
    <h2>${p.emoji} ${p.name}</h2>
    <p>${p.desc}</p>
    <div class="facts">
      ${p.facts.map(([k, v]) => `<div class="fact"><b>${k}</b>${v}</div>`).join("")}
    </div>
  `;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}
function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

grid.addEventListener("click", e => {
  const card = e.target.closest(".planet-card");
  if (card) openPlanet(card.dataset.id);
});
document.getElementById("modalClose").addEventListener("click", closeModal);
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

/* ===================== ЧАТ ===================== */
const chatPanel = document.getElementById("chatPanel");
const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");

const openChatBtn = document.getElementById("openChatBtn");
const heroChatBtn = document.getElementById("heroChatBtn");
const chatCloseBtn = document.getElementById("chatCloseBtn");

function openChat() {
  chatPanel.classList.add("open");
  chatPanel.setAttribute("aria-hidden", "false");
  chatInput.focus();
}
function closeChat() {
  chatPanel.classList.remove("open");
  chatPanel.setAttribute("aria-hidden", "true");
}

openChatBtn.addEventListener("click", openChat);
heroChatBtn.addEventListener("click", openChat);
chatCloseBtn.addEventListener("click", closeChat);

/* ---- Сообщения ---- */
function addMessage(role, text) {
  const div = document.createElement("div");
  div.className = `msg ${role === "user" ? "msg-user" : "msg-bot"}`;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

/* ---- История диалога ---- */
const history = [];

/* ---- Системный промпт ---- */
function buildSystemPrompt() {
  let base = "Ты — дружелюбный AI-ассистент сайта «Космо-Обсерватория». " +
    "Отвечай кратко (до 5 предложений), по-русски, интересно и по делу. " +
    "Тема — астрономия, планеты, космос.";
  if (currentPlanet) {
    base += ` Сейчас пользователь смотрит карточку планеты «${currentPlanet.name}»: ${currentPlanet.desc}`;
  }
  return base;
}

/* ---- Запрос к Python-бэкенду (GigaChat) ---- */
async function askLLM(userText) {
  const res = await fetch(CHAT_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: userText,
      system_prompt: buildSystemPrompt(),
      history: history.slice(-10), // необязательно — если бэкенд поддерживает
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Бэкенд ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = await res.json();
  const reply = (data && data.reply) ? String(data.reply).trim() : "";
  if (!reply) throw new Error("Пустой ответ от GigaChat");
  return reply;
}

/* ---- Демо-ответы (fallback, если бэкенд недоступен) ---- */
function demoAnswer(q) {
  const text = q.toLowerCase();
  const planet = PLANETS.find(p => text.includes(p.name.toLowerCase()));
  if (planet) {
    return `${planet.emoji} ${planet.name}: ${planet.desc}\n\n(Демо-режим: бэкенд с GigaChat недоступен.)`;
  }
  if (/привет|здравств|hi|hello/.test(text)) {
    return "Привет! 👋 Сейчас я в демо-режиме. Запустите Python-бэкенд, чтобы общаться с GigaChat.";
  }
  return "Интересный вопрос! 🌌 Сейчас я в демо-режиме. Запустите Python-бэкенд с GigaChat, чтобы получить настоящий ответ.";
}

/* ---- Отправка ---- */
chatForm.addEventListener("submit", async e => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;

  addMessage("user", text);
  chatInput.value = "";
  history.push({ role: "user", content: text });

  const typing = addMessage("bot", "…");
  typing.classList.add("msg-typing");

  try {
    const reply = await askLLM(text);
    typing.remove();
    addMessage("bot", reply);
    history.push({ role: "assistant", content: reply });
  } catch (err) {
    typing.remove();
    // Пытаемся дать демо-ответ, если бэкенд недоступен
    if (err instanceof TypeError || /Failed to fetch|NetworkError/i.test(err.message)) {
      addMessage("bot", demoAnswer(text));
    } else {
      addMessage("bot", `⚠️ Ошибка: ${err.message}\nПроверьте, что Python-бэкенд запущен на ${API_BASE}.`);
    }
  }
});