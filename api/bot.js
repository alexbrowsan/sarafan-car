const { readBody, send } = require("./_lib/http.js");

const APP_URL = "https://sarafan-car.vercel.app/";
const JSON_HDR = { "content-type": "application/json; charset=utf-8" };

function json(res, status, body) {
  return send(res, status, body, JSON_HDR);
}

async function telegram(method, payload) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("нет TELEGRAM_BOT_TOKEN");
  const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: JSON_HDR,
    body: JSON.stringify(payload),
  });
  const data = await r.json();
  if (!data.ok) throw new Error(data.description || method);
  return data;
}

async function ensureWebhook() {
  if (!process.env.TELEGRAM_BOT_TOKEN) return { ok: false, error: "нет TELEGRAM_BOT_TOKEN" };
  await telegram("setWebhook", { url: `${APP_URL}api/bot` });
  return { ok: true };
}

async function sendStart(chatId) {
  await telegram("sendMessage", {
    chat_id: chatId,
    text: "Посчитайте стоимость авто с доставкой и растаможкой или задайте вопрос менеджеру.",
    reply_markup: {
      inline_keyboard: [[{ text: "Открыть калькулятор", web_app: { url: APP_URL } }]],
    },
  });
}

module.exports = async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const result = await ensureWebhook();
      return json(res, result.ok ? 200 : 400, result);
    }
    if (req.method !== "POST") return json(res, 405, { error: "method" });
    if (!process.env.TELEGRAM_BOT_TOKEN) return json(res, 200, { ok: true });

    let update = {};
    try {
      update = JSON.parse(await readBody(req));
    } catch {
      return json(res, 200, { ok: true });
    }

    const msg = update.message;
    const text = msg && typeof msg.text === "string" ? msg.text : "";
    const chatId = msg && msg.chat && msg.chat.id;
    if (chatId && text.startsWith("/start")) await sendStart(chatId);
    return json(res, 200, { ok: true });
  } catch (e) {
    return json(res, 200, { ok: true, error: e instanceof Error ? e.message : String(e) });
  }
};
