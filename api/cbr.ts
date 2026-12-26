import type { IncomingMessage, ServerResponse } from "node:http";
import { errorCard } from "./_lib/card";
import { notifyManagers } from "./_lib/notify";

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.end("method");
    return;
  }
  try {
    const r = await fetch("https://www.cbr.ru/scripts/XML_daily.asp", {
      signal: AbortSignal.timeout(2500),
    });
    if (!r.ok) throw new Error(String(r.status));
    const xml = await r.text();
    res.statusCode = 200;
    res.setHeader("content-type", "application/xml; charset=utf-8");
    res.setHeader("cache-control", "public, max-age=300");
    res.end(xml);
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
    res.statusCode = 502;
    res.end("cbr");
  }
}
