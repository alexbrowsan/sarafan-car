function isNodeRes(res) {
  return Boolean(res && typeof res.end === "function");
}

function send(res, status, body, headers) {
  const payload = typeof body === "string" ? body : JSON.stringify(body);
  if (isNodeRes(res)) {
    res.statusCode = status;
    if (headers) {
      for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
    }
    res.end(payload);
    return undefined;
  }
  return new Response(payload, { status, headers });
}

function readBody(req) {
  if (req && typeof req.text === "function") return req.text();
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

module.exports = { send, readBody };
