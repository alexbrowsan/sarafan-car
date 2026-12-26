import { calc } from "../src/lib/calc/index.ts";

const rates = { KRW: 0, USD: 82.0458, EUR: 87.6085, RUB: 1 };
const asOf = new Date(2026, 11, 25);

const r = calc({
  price: 23_000,
  currency: "USD",
  cc: 1650,
  power: 215,
  powerUnit: "hp",
  year: 2022,
  month: 6,
  engine: "petrol",
  firstCar: true,
  city: "vladivostok",
  rates,
  asOf,
});

const cost = 23_000 * 82.0458;
console.log(JSON.stringify(r, null, 2));
console.log("\nцена авто", Math.round(cost * 100) / 100);
if (r.ok) {
  console.log("схема", r.scheme, "возраст", r.ageBand, "кВт", r.kw);
  console.log("итог наш", r.total);
}
