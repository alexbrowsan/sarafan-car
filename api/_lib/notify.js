async function notifyManagers(text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.MANAGER_CHAT_ID;
  if (!token || !chat) return;
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`telegram ${res.status}: ${err}`);
  }
}

module.exports = { notifyManagers };
