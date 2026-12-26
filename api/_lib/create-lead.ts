import { createClient } from "@supabase/supabase-js";
import { errorCard, leadCard, type LeadKind, type LeadRow } from "./card";
import { notifyManagers } from "./notify";
import { userFromInitData, type TgUser } from "./verify-init-data";

const KINDS: LeadKind[] = ["calc_tks", "calc_markup", "question", "engine", "age"];

export type LeadRequest = {
  kind?: string;
  initData?: string;
  telegram?: { id?: number; username?: string; name?: string } | null;
  phone?: string;
  question?: string;
  city?: string;
  firstCar?: boolean;
  currency?: string;
  price?: number;
  year?: number;
  month?: number;
  cc?: number;
  power?: number;
  powerUnit?: string;
  engine?: string;
  totalRub?: number;
  payload?: Record<string, unknown>;
};

function supabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("нет SUPABASE_URL или SUPABASE_SERVICE_ROLE_KEY");
  return createClient(url, key, { auth: { persistSession: false } });
}

function emptyToNull(s: string | undefined): string | null {
  const t = s?.trim();
  return t ? t : null;
}

function tgFromBody(body: LeadRequest): TgUser | null {
  const id = body.telegram?.id;
  if (typeof id !== "number") return null;
  const name = body.telegram?.name?.trim() ?? "";
  const [first_name, ...rest] = name.split(" ");
  return {
    id,
    username: body.telegram?.username,
    first_name: first_name || undefined,
    last_name: rest.join(" ") || undefined,
  };
}

export function resolveUser(body: LeadRequest): TgUser | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const fromInit = userFromInitData(body.initData ?? "", token);
  if (token) return fromInit;
  return fromInit ?? tgFromBody(body);
}

function rowFromRequest(body: LeadRequest, user: TgUser | null): LeadRow {
  const kind = KINDS.includes(body.kind as LeadKind) ? (body.kind as LeadKind) : "question";
  return {
    kind,
    tg_id: user?.id ?? null,
    tg_name: [user?.first_name, user?.last_name].filter(Boolean).join(" ") || null,
    tg_username: user?.username || null,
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

export async function createLead(body: LeadRequest): Promise<{ id: string }> {
  if (process.env.TELEGRAM_BOT_TOKEN && !userFromInitData(body.initData ?? "", process.env.TELEGRAM_BOT_TOKEN)) {
    throw Object.assign(new Error("нет подписи Telegram"), { status: 401 });
  }
  const user = resolveUser(body);
  const row = rowFromRequest(body, user);
  const db = supabase();
  const { data, error } = await db.from("leads").insert(row).select("id").single();
  if (error || !data) throw new Error(error?.message || "не записалось в базу");
  try {
    await notifyManagers(leadCard(row));
  } catch (e) {
    try {
      await notifyManagers(
        errorCard({
          what: "отправка в группу",
          who: `${row.tg_name || "—"}, ${row.tg_id ?? "—"}`,
          wanted: row.kind.startsWith("calc") ? "расчёт" : "вопрос",
          text: e instanceof Error ? e.message : String(e),
        }),
      );
    } catch {
      /* already saved in DB */
    }
  }
  return { id: data.id as string };
}

export async function reportFailure(opts: {
  what: "ЦБ" | "база" | "отправка в группу";
  body: LeadRequest;
  text: string;
}) {
  const user = resolveUser(opts.body);
  const name = [user?.first_name, user?.last_name].filter(Boolean).join(" ") || "—";
  try {
    await notifyManagers(
      errorCard({
        what: opts.what,
        who: `${name}, ${user?.id ?? "—"}`,
        wanted: opts.body.kind?.startsWith("calc") ? "расчёт" : "вопрос",
        text: opts.text,
      }),
    );
  } catch {
    /* ignore */
  }
}
