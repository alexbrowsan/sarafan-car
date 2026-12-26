import { errorCard } from "./_lib/card";
import { notifyManagers } from "./_lib/notify";

export async function GET() {
  try {
    const r = await fetch("https://www.cbr.ru/scripts/XML_daily.asp", {
      signal: AbortSignal.timeout(2500),
    });
    if (!r.ok) throw new Error(String(r.status));
    const xml = await r.text();
    return new Response(xml, {
      status: 200,
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=300",
      },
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
    return new Response("cbr", { status: 502 });
  }
}
