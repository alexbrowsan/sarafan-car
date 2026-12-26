const { createClient } = require("@supabase/supabase-js");
const { errorCard, leadCard } = require("./card.cjs");
const { notifyManagers } = require("./notify.cjs");
const { userFromInitData } = require("./verify-init-data.cjs");

const KINDS = ["calc_tks", "calc_markup", "question", "engine", "age"];

function supabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("нет SUPABASE_URL или SUPABASE_SERVICE_ROLE_KEY");
  return createClient(url, key, { auth: { persistSession: false } });
}

function emptyToNull(s) {
  const t = typeof s === "string" ? s.trim() : "";
  return t ? t : null;
}

function tgFromBody(body) {
  const id = body.telegram && body.telegram.id;
  if (typeof id !== "number") return null;
  const name = (body.telegram.name || "").trim();
  const [first_name, ...rest] = name.split(" ");
  return {
    id,
    username: body.telegram.username,
    first_name: first_name || undefined,
    last_name: rest.join(" ") || undefined,
  };
}

function resolveUser(body) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const fromInit = userFromInitData(body.initData || "", token);
  if (token) return fromInit;
  return fromInit || tgFromBody(body);
}

function rowFromRequest(body, user) {
  const kind = KINDS.includes(body.kind) ? body.kind : "question";
  return {
    kind,
    tg_id: user && user.id ? user.id : null,
    tg_name: user ? [user.first_name, user.last_name].filter(Boolean).join(" ") || null : null,
    tg_username: (user && user.username) || null,
    phone: emptyToNull(body.phone),
    question: emptyToNull(body.question),
    city: emptyToNull(body.city),
    first_car: typeof body.firstCar === "boolean" ? body.firstCar : null,
    currency: emptyToNull(body.currency),
    price: typeof body.price === "number" ? body.price : null,
    year: typeof body.year === "number" ? body.year : null,
    month: typeof body.month === "number" ? body.month : null,
    cc: typeof body.cc === "number" ? body.cc : null,
    power: typeof body.power === "number" ? body.power : null,
    power_unit: emptyToNull(body.powerUnit),
    engine: emptyToNull(body.engine),
    total_rub: typeof body.totalRub === "number" ? body.totalRub : null,
    payload: body.payload && typeof body.payload === "object" ? body.payload : {},
  };
}

async function createLead(body) {
  if (
    process.env.TELEGRAM_BOT_TOKEN &&
    !userFromInitData(body.initData || "", process.env.TELEGRAM_BOT_TOKEN)
  ) {
    const err = new Error("нет подписи Telegram");
    err.status = 401;
    throw err;
  }
  const user = resolveUser(body);
  const row = rowFromRequest(body, user);
  const db = supabase();
  const { data, error } = await db.from("leads").insert(row).select("id").single();
  if (error || !data) throw new Error((error && error.message) || "не записалось в базу");
  try {
    await notifyManagers(leadCard(row));
  } catch (e) {
    try {
      await notifyManagers(
        errorCard({
          what: "отправка в группу",
          who: `${row.tg_name || "—"}, ${row.tg_id ?? "—"}`,
          wanted: String(row.kind).startsWith("calc") ? "расчёт" : "вопрос",
          text: e instanceof Error ? e.message : String(e),
        }),
      );
    } catch {
      /* already saved in DB */
    }
  }
  return { id: data.id };
}

async function reportFailure(opts) {
  const user = resolveUser(opts.body || {});
  const name = user ? [user.first_name, user.last_name].filter(Boolean).join(" ") || "—" : "—";
  try {
    await notifyManagers(
      errorCard({
        what: opts.what,
        who: `${name}, ${user && user.id ? user.id : "—"}`,
        wanted: opts.body && String(opts.body.kind || "").startsWith("calc") ? "расчёт" : "вопрос",
        text: opts.text,
      }),
    );
  } catch {
    /* ignore */
  }
}

module.exports = { createLead, reportFailure };
