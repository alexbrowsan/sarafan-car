import customs from "../../../data/customs.json";
import commercial from "../../../data/util-commercial.json";

export type Engine = "petrol" | "diesel" | "other";
export type Currency = "KRW" | "USD" | "EUR" | "RUB";
export type City = "vladivostok" | "other";
export type PowerUnit = "hp" | "kw";

export type Rates = {
  KRW: number;
  USD: number;
  EUR: number;
  RUB: number;
};

export type CalcInput = {
  price: number;
  currency: Currency;
  cc: number;
  power: number;
  powerUnit: PowerUnit;
  year: number;
  month: number;
  engine: Engine;
  firstCar: boolean;
  city: City;
  rates: Rates;
  asOf?: Date;
};

export type NeedsManager = {
  ok: false;
  reason: "engine" | "age";
};

export type CalcOk = {
  ok: true;
  scheme: "tks" | "markup";
  ageBand: "lt3" | "y3to5";
  hp: number;
  kw: number;
  costRub: number;
  duty: number;
  fee: number;
  utilPreferential: number;
  utilCommercial: number;
  utilInTotal: number;
  utilResale: number;
  companyRub: number;
  usdExtraRub: number;
  deliveryRub: number;
  markup25Rub: number;
  total: number;
};

export type CalcResult = NeedsManager | CalcOk;

const HP_TO_KW = customs.hp_to_kw;

function money(n: number): number {
  return Math.round(n * 100) / 100;
}

function pick<T extends { max_eur?: number | null; max_rub?: number | null; max_cc?: number | null }>(
  rows: T[],
  key: "max_eur" | "max_rub" | "max_cc",
  val: number,
): T {
  const found = rows.find((r) => r[key] == null || val <= (r[key] as number));
  if (!found) throw new Error(`no band for ${key}=${val}`);
  return found;
}

export function monthsOld(year: number, month: number, asOf: Date): number {
  return (asOf.getFullYear() - year) * 12 + (asOf.getMonth() + 1 - month);
}

export function ageBand(months: number): "lt3" | "y3to5" | "over5" {
  if (months < 36) return "lt3";
  if (months < 60) return "y3to5";
  return "over5";
}

function toKw(power: number, unit: PowerUnit): number {
  return unit === "kw" ? power : power * HP_TO_KW;
}

function toHp(power: number, unit: PowerUnit): number {
  return unit === "hp" ? power : power / HP_TO_KW;
}

function rateYear(asOf: Date): "2026" | "2027" {
  return asOf.getFullYear() >= 2027 ? "2027" : "2026";
}

function commercialUtil(cc: number, kw: number, young: boolean, asOf: Date): number {
  const year = rateYear(asOf);
  const row = commercial.rows.find(
    (r) => (r.max_cc == null || cc <= r.max_cc) && (r.max_kw == null || kw <= r.max_kw),
  );
  if (!row) throw new Error("no commercial util row");
  const cell = row[year];
  return young ? cell.up_to_3y : cell.over_3y;
}

function tksDuty(costEur: number, cc: number, band: "lt3" | "y3to5", eurRub: number): number {
  if (band === "lt3") {
    const r = pick(customs.etc_ice.up_to_3y, "max_eur", costEur);
    const dutyEur = Math.max((costEur * r.pct) / 100, cc * r.min_eur_per_cc);
    return dutyEur * eurRub;
  }
  const r = pick(customs.etc_ice.y3_to_5, "max_cc", cc);
  return cc * r.eur_per_cc * eurRub;
}

function customsFee(costRub: number): number {
  return pick(customs.customs_fee_rub, "max_rub", costRub).fee;
}

export function calc(input: CalcInput): CalcResult {
  if (input.engine === "other") return { ok: false, reason: "engine" };

  const asOf = input.asOf ?? new Date();
  const months = monthsOld(input.year, input.month, asOf);
  const band = ageBand(months);
  if (band === "over5") return { ok: false, reason: "age" };

  const kw = toKw(input.power, input.powerUnit);
  const hp = toHp(input.power, input.powerUnit);
  const young = band === "lt3";
  const pref = customs.util.preferential;
  const rubPerUnit = input.rates[input.currency];
  const costRub = money(input.price * rubPerUnit);
  const costEur = costRub / input.rates.EUR;
  const usdExtraRub = money(customs.company.usd_extra * input.rates.USD);
  const utilComm = commercialUtil(input.cc, kw, young, asOf);
  const canPreferential =
    input.firstCar && hp <= pref.max_hp && kw <= pref.max_kw && input.cc <= pref.max_cc;
  const utilPref = money(
    customs.util.base_m1 * (young ? pref.coef_up_to_3y : pref.coef_over_3y),
  );

  if (hp > pref.max_hp || kw > pref.max_kw) {
    const markup25Rub = money(costRub * customs.company.markup_pct);
    const total = money(
      costRub + markup25Rub + usdExtraRub + customs.company.markup_rub + utilComm,
    );
    return {
      ok: true,
      scheme: "markup",
      ageBand: band,
      hp,
      kw,
      costRub,
      duty: 0,
      fee: 0,
      utilPreferential: 0,
      utilCommercial: utilComm,
      utilInTotal: utilComm,
      utilResale: utilComm,
      companyRub: customs.company.markup_rub,
      usdExtraRub,
      deliveryRub: 0,
      markup25Rub,
      total,
    };
  }

  const duty = money(tksDuty(costEur, input.cc, band, input.rates.EUR));
  const fee = customsFee(costRub);
  const utilInTotal = canPreferential ? utilPref : utilComm;
  const deliveryRub = input.city === "vladivostok" ? 0 : customs.company.other_city_rub;
  const total = money(
    costRub + duty + fee + utilInTotal + customs.company.tks_rub + usdExtraRub + deliveryRub,
  );

  return {
    ok: true,
    scheme: "tks",
    ageBand: band,
    hp,
    kw,
    costRub,
    duty,
    fee,
    utilPreferential: canPreferential ? utilPref : 0,
    utilCommercial: utilComm,
    utilInTotal,
    utilResale: utilComm,
    companyRub: customs.company.tks_rub,
    usdExtraRub,
    deliveryRub,
    markup25Rub: 0,
    total,
  };
}
