import { createLead, reportFailure, type LeadRequest } from "./_lib/create-lead";

export async function POST(request: Request) {
  let body: LeadRequest = {};
  try {
    body = (await request.json()) as LeadRequest;
  } catch {
    return Response.json({ error: "json" }, { status: 400 });
  }
  try {
    const { id } = await createLead(body);
    return Response.json({ ok: true, id });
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
    return Response.json({ error: err.message || "fail" }, { status });
  }
}
