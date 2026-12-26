const { errorCard } = require("./_lib/card.cjs");
const { notifyManagers } = require("./_lib/notify.cjs");
const { send } = require("./_lib/http.cjs");

module.exports = async function handler(req, res) {
  try {
    if (req.method !== "GET") return send(res, 405, "method");
    const r = await fetch("https://www.cbr.ru/scripts/XML_daily.asp", {
      signal: AbortSignal.timeout(2500),
    });
    if (!r.ok) throw new Error(String(r.status));
    const xml = await r.text();
    return send(res, 200, xml, {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=300",
    });
  } catch (e) {
    try {
      await notifyManagers(
        errorCard({
          what: "ЦБ",
          who: "—",
          wanted: "курс",
          text: e instanceof Error ? e.message : String(e),
        }),
      );
    } catch {
      /* ignore */
    }
    return send(res, 502, "cbr");
  }
};
