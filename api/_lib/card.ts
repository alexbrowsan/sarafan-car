export type LeadKind = "calc_tks" | "calc_markup" | "question" | "engine" | "age";

export type LeadRow = {
  kind: LeadKind;
  tg_id: number | null;
  tg_name: string | null;
  tg_username: string | null;
  phone: string | null;
  question: string | null;
  city: string | null;
  first_car: boolean | null;
  currency: string | null;
  price: number | null;
  year: number | null;
  month: number | null;
  cc: number | null;
  power: number | null;
  power_unit: string | null;
  engine: string | null;
  total_rub: number | null;
  payload: Record<string, unknown>;
};

function rub(n: unknown): string {
  if (typeof n !== "number" || !Number.isFinite(n)) return "—";
  return (
    new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(Math.round(n)) + " ₽"
  );
}

function kindTitle(kind: LeadKind): string {
  if (kind === "calc_tks") return "расчёт до 160 л.с.";
  if (kind === "calc_markup") return "расчёт свыше 160 л.с.";
  if (kind === "engine") return "нестандарт / электро / гибрид";
  if (kind === "age") return "авто старше 5 лет";
  return "вопрос";
}

function cityLabel(city: string | null): string {
  if (city === "vladivostok") return "Владивосток";
  if (city === "other") return "Другой город";
  return city || "—";
}

function engineLabel(engine: string | null): string {
  if (engine === "petrol") return "бензин";
  if (engine === "diesel") return "дизель";
  if (engine === "other") return "другое";
  return engine || "—";
}

function powerLabel(row: LeadRow): string {
  if (row.power == null) return "—";
  const unit = row.power_unit === "kw" ? "кВт" : "л.с.";
  return `${row.power} ${unit}`;
}

export function leadCard(row: LeadRow): string {
  const p = row.payload;
  const result = (p.result ?? {}) as Record<string, unknown>;
  const lines = [
    `Заявка: ${kindTitle(row.kind)}`,
    `Имя: ${row.tg_name || "—"}`,
    `Username: ${row.tg_username ? `@${row.tg_username}` : "—"}`,
    `Telegram id: ${row.tg_id ?? "—"}`,
    `Телефон: ${row.phone || "не указал"}`,
    `Город доставки: ${cityLabel(row.city)}`,
    `Первое авто за 12 мес: ${row.first_car == null ? "—" : row.first_car ? "да" : "нет"}`,
    "---",
  ];

  if (row.kind === "calc_tks" || row.kind === "calc_markup") {
    lines.push(
      `Цена: ${row.price ?? "—"} ${row.currency ?? ""}`.trim(),
      `Год и месяц выпуска: ${row.year ?? "—"}/${String(row.month ?? "").padStart(2, "0")}`,
      `Объём: ${row.cc ?? "—"} см³`,
      `Мощность: ${powerLabel(row)}`,
      `Двигатель: ${engineLabel(row.engine)}`,
      "---",
      `Стоимость в ₽: ${rub(result.costRub ?? row.total_rub)}`,
    );
    if (row.kind === "calc_tks") {
      lines.push(
        `Пошлина: ${rub(result.duty)}`,
        `Сбор: ${rub(result.fee)}`,
        `Утиль (в итог): ${rub(result.utilInTotal)}`,
        `Доставка и документы: ${rub(
          Number(result.companyRub ?? 0) +
            Number(result.usdExtraRub ?? 0) +
            Number(result.deliveryRub ?? 0),
        )}`,
      );
    } else {
      lines.push(
        `Цена + 25%: ${rub(result.markup25Rub)}`,
        `1 200 $: ${rub(result.usdExtraRub)}`,
        `300 000 ₽: ${rub(result.companyRub)}`,
        `Утиль полный: ${rub(result.utilInTotal)}`,
      );
    }
    lines.push(`Итого: ${rub(row.total_rub)}`, "---");
  }

  lines.push(
    `Вопрос клиента: ${row.question?.trim() || "—"}`,
    `Время (MSK): ${new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" })}`,
  );
  return lines.join("\n");
}

export function errorCard(opts: {
  what: string;
  who: string;
  wanted: string;
  text: string;
}): string {
  return [
    "ОШИБКА",
    `Что упало: ${opts.what}`,
    `Кто: ${opts.who}`,
    `Что хотел: ${opts.wanted}`,
    `Текст ошибки: ${opts.text}`,
  ].join("\n");
}
