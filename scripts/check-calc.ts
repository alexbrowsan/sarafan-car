import { calc, type CalcInput, type Currency, type City, type Engine } from "../src/lib/calc/index.ts";

function arg(name: string, fallback: string): string {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

function money(n: number): string {
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(n) + " ₽";
}

async function cbrRates() {
  const xml = await fetch("https://www.cbr.ru/scripts/XML_daily.asp").then((r) => r.text());
  const pick = (code: string) => {
    const block = xml.split(`<CharCode>${code}</CharCode>`)[1];
    if (!block) throw new Error(`нет курса ${code}`);
    const nom = Number(block.split("<Nominal>")[1].split("</Nominal>")[0].replace(",", "."));
    const val = Number(block.split("<Value>")[1].split("</Value>")[0].replace(",", "."));
    return val / nom;
  };
  return { KRW: pick("KRW"), USD: pick("USD"), EUR: pick("EUR"), RUB: 1 };
}

function printHelp() {
  console.log(`Проверка движка. Пример:

  npm run calc -- --price 35000000 --cc 1999 --hp 155 --year 2023 --month 6

Флаги:
  --price     цена авто
  --currency  KRW | USD | EUR | RUB     (сейчас ${arg("currency", "KRW")})
  --cc        объём см³
  --hp        мощность л.с.             (или --kw)
  --year      год выпуска
  --month     месяц 1–12
  --engine    petrol | diesel | other
  --first     yes | no                  первое авто за 12 мес
  --city      vladivostok | other
`);
}

const input: CalcInput = {
  price: Number(arg("price", "35000000")),
  currency: arg("currency", "KRW").toUpperCase() as Currency,
  cc: Number(arg("cc", "1999")),
  power: arg("kw", "") ? Number(arg("kw", "")) : Number(arg("hp", "155")),
  powerUnit: arg("kw", "") ? "kw" : "hp",
  year: Number(arg("year", "2023")),
  month: Number(arg("month", "6")),
  engine: arg("engine", "petrol") as Engine,
  firstCar: arg("first", "yes") !== "no",
  city: arg("city", "vladivostok") as City,
  rates: { KRW: 0.0616562, USD: 90, EUR: 89.1485, RUB: 1 },
};

if (process.argv.includes("--help")) {
  printHelp();
  process.exit(0);
}

const rates = await cbrRates().catch(() => null);
if (rates) {
  input.rates = rates;
  console.log(
    `Курс ЦБ: 1 $ = ${rates.USD.toFixed(4)} ₽, 1 € = ${rates.EUR.toFixed(4)} ₽, 1 ₩ = ${rates.KRW.toFixed(6)} ₽`,
  );
} else {
  console.log("ЦБ не ответил — тестовые курсы из примера питона");
}

const r = calc(input);
console.log(
  `\nВвод: ${input.price} ${input.currency}, ${input.cc} см³, ${input.power} ${input.powerUnit === "hp" ? "л.с." : "кВт"}, ${input.year}-${String(input.month).padStart(2, "0")}, ${input.engine}, первое авто ${input.firstCar ? "да" : "нет"}, ${input.city === "vladivostok" ? "Владивосток" : "другой город"}`,
);

if (!r.ok) {
  console.log(`\nНе считает: ${r.reason === "age" ? "авто старше 5 лет → менеджеру" : "нестандартный двигатель → менеджеру"}`);
  process.exit(0);
}

console.log(`\nСхема: ${r.scheme === "tks" ? "до 160 л.с. (TKS)" : "свыше 160 л.с. (25% + полный утиль)"}`);
console.log(`Возраст: ${r.ageBand === "lt3" ? "до 3 лет" : "3–5 лет"}`);
console.log(`Стоимость авто:     ${money(r.costRub)}`);
if (r.scheme === "tks") {
  console.log(`Пошлина:            ${money(r.duty)}`);
  console.log(`Таможенный сбор:    ${money(r.fee)}`);
  console.log(`Утиль льготный:     ${money(r.utilInTotal)}`);
  console.log(`Утиль при перепродаже (не в итоге): ${money(r.utilResale)}`);
  console.log(`Услуги компании:    ${money(r.companyRub)}`);
  console.log(`1 200 $:            ${money(r.usdExtraRub)}`);
  console.log(`Доставка:           ${money(r.deliveryRub)}`);
} else {
  console.log(`+25% от цены:       ${money(r.markup25Rub)}`);
  console.log(`1 200 $:            ${money(r.usdExtraRub)}`);
  console.log(`Пакет 300 000:      ${money(r.companyRub)}`);
  console.log(`Утиль полный:       ${money(r.utilInTotal)}`);
}
console.log(`--------------------------------`);
console.log(`ИТОГО:               ${money(r.total)}`);
