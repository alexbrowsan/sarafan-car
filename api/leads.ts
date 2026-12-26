import type { IncomingMessage, ServerResponse } from "node:http";
import { createLead, reportFailure, type LeadRequest } from "./_lib/create-lead";

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader("content-type", "application/json; charset=utf-8");
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: "method" }));
    return;
  }
  let body: LeadRequest = {};
  try {
    body = JSON.parse(await readBody(req)) as LeadRequest;
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: "json" }));
    return;
  }
  try {
    const { id } = await createLead(body);
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, id }));
  } catch (e) {
    const err = e as Error & { status?: number };
    const status = err.status === 401 ? 401 : 500;
    if (status === 500) {
      await reportFailure({
        what: "база",
        body,
        text: err.message || String(e),
      });
    }
    res.statusCode = status;
    res.end(JSON.stringify({ error: err.message || "fail" }));
  }
}
