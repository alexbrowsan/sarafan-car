import { describe, expect, it } from "vitest";
import { ageBand, calc, monthsOld } from "./index";

const rates = {
  KRW: 0.0616562,
  USD: 90,
  EUR: 89.1485,
  RUB: 1,
};

const asOf = new Date(2026, 11, 25);

describe("возраст", () => {
  it("3–5 лет для примера 2023-06 на 2026-12-25", () => {
    expect(monthsOld(2023, 6, asOf)).toBe(42);
    expect(ageBand(42)).toBe("y3to5");
  });

  it("младше 3 лет", () => {
    expect(ageBand(monthsOld(2024, 12, asOf))).toBe("lt3");
  });

  it("5 лет и старше — к менеджеру", () => {
    expect(ageBand(monthsOld(2021, 12, asOf))).toBe("over5");
  });
});

describe("до 160 л.с. как их python / TKS", () => {
  const base = {
    price: 35_000_000,
    currency: "KRW" as const,
    cc: 1999,
    power: 155,
    powerUnit: "hp" as const,
    engine: "petrol" as const,
    firstCar: true,
    city: "vladivostok" as const,
    rates,
    asOf,
  };

  it("пошлина, сбор и льготный утиль совпадают с customs_calc.py", () => {
    const r = calc({ ...base, year: 2023, month: 6 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.scheme).toBe("tks");
    expect(r.costRub).toBe(2_157_967);
    expect(r.duty).toBe(481_161.2);
    expect(r.fee).toBe(13_541);
    expect(r.utilPreferential).toBe(5_200);
    expect(r.utilInTotal).toBe(5_200);
  });

  it("итог = TKS + 100 000 + 1 200 $ , Владивосток без 200 000", () => {
    const r = calc({ ...base, year: 2023, month: 6 });
    if (!r.ok) throw new Error("expected calc");
    expect(r.companyRub).toBe(100_000);
    expect(r.usdExtraRub).toBe(108_000);
    expect(r.deliveryRub).toBe(0);
    expect(r.total).toBe(money(2_157_967 + 481_161.2 + 13_541 + 5_200 + 100_000 + 108_000));
    expect(r.utilResale).toBe(1_408_800);
  });

  it("другой город добавляет 200 000 в доставку", () => {
    const r = calc({ ...base, year: 2023, month: 6, city: "other" });
    if (!r.ok) throw new Error("expected calc");
    expect(r.deliveryRub).toBe(200_000);
    expect(r.total).toBe(money(2_157_967 + 481_161.2 + 13_541 + 5_200 + 100_000 + 108_000 + 200_000));
  });

  it("не первое авто — в итог коммерческий утиль, схема TKS", () => {
    const r = calc({ ...base, year: 2023, month: 6, firstCar: false });
    if (!r.ok) throw new Error("expected calc");
    expect(r.scheme).toBe("tks");
    expect(r.utilPreferential).toBe(0);
    expect(r.utilInTotal).toBe(1_408_800);
  });
});

describe("свыше 160 л.с.", () => {
  it("1999 см³ / 186 л.с. / до 3 лет / 2026: полный утиль 900 000, без пошлины, город не влияет", () => {
    const input = {
      price: 35_000_000,
      currency: "KRW" as const,
      cc: 1999,
      power: 186,
      powerUnit: "hp" as const,
      year: 2024,
      month: 6,
      engine: "petrol" as const,
      firstCar: true,
      city: "other" as const,
      rates,
      asOf,
    };
    const r = calc(input);
    if (!r.ok) throw new Error("expected calc");
    expect(r.scheme).toBe("markup");
    expect(r.duty).toBe(0);
    expect(r.fee).toBe(0);
    expect(r.deliveryRub).toBe(0);
    expect(r.utilInTotal).toBe(900_000);
    expect(r.companyRub).toBe(300_000);
    expect(r.markup25Rub).toBe(money(2_157_967 * 0.25));
    expect(r.total).toBe(
      money(2_157_967 + 2_157_967 * 0.25 + 108_000 + 300_000 + 900_000),
    );
  });
});

describe("не считаем", () => {
  it("двигатель «другое»", () => {
    const r = calc({
      price: 1,
      currency: "RUB",
      cc: 1500,
      power: 100,
      powerUnit: "hp",
      year: 2024,
      month: 1,
      engine: "other",
      firstCar: true,
      city: "vladivostok",
      rates,
      asOf,
    });
    expect(r).toEqual({ ok: false, reason: "engine" });
  });

  it("старше 5 лет", () => {
    const r = calc({
      price: 35_000_000,
      currency: "KRW",
      cc: 1999,
      power: 155,
      powerUnit: "hp",
      year: 2020,
      month: 12,
      engine: "petrol",
      firstCar: true,
      city: "vladivostok",
      rates,
      asOf,
    });
    expect(r).toEqual({ ok: false, reason: "age" });
  });
});

function money(n: number): number {
  return Math.round(n * 100) / 100;
}
