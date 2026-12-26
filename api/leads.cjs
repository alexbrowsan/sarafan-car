const { createLead, reportFailure } = require("./_lib/create-lead.cjs");
const { readBody, send } = require("./_lib/http.cjs");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return send(res, 405, { error: "method" }, { "content-type": "application/json; charset=utf-8" });
  }
  let body = {};
  try {
    body = JSON.parse(await readBody(req));
  } catch {
    return send(res, 400, { error: "json" }, { "content-type": "application/json; charset=utf-8" });
  }
  try {
    const { id } = await createLead(body);
    return send(res, 200, { ok: true, id }, { "content-type": "application/json; charset=utf-8" });
  } catch (e) {
    const status = e && e.status === 401 ? 401 : 500;
    if (status === 500) {
      await reportFailure({
        what: "база",
        body,
        text: (e && e.message) || String(e),
      });
    }
    return send(
      res,
      status,
      { error: (e && e.message) || "fail" },
      { "content-type": "application/json; charset=utf-8" },
    );
  }
};
