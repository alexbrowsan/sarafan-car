import { Info } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Chips } from "../components/Chips";
import { Dropdown } from "../components/Dropdown";
import { Consent } from "../components/Consent";
import { Screen } from "../components/Screen";
import { calc, type City, type Currency, type Engine, type PowerUnit } from "../lib/calc";
import { loadRates, prefetchRates } from "../lib/cbr";
import { formatAmountInput, parseAmount } from "../lib/format";
import { loadForm, saveAskReason, saveForm, saveResult, type FormDraft } from "../lib/session";

const MONTHS = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

export function CalculatorPage() {
  const nav = useNavigate();
  const years = useMemo(() => {
    const y = new Date().getFullYear();
    return Array.from({ length: 16 }, (_, i) => y - i);
  }, []);
  const [form, setForm] = useState<FormDraft>(loadForm);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [firstHint, setFirstHint] = useState(false);

  useEffect(() => {
    prefetchRates();
  }, []);

  const patch = (p: Partial<FormDraft>) => {
    const next = { ...form, ...p };
    setForm(next);
    saveForm(next);
  };

  const ready =
    form.pd &&
    parseAmount(form.price) > 0 &&
    parseAmount(form.cc) > 0 &&
    Number(form.power) > 0 &&
    Boolean(form.year) &&
    Boolean(form.month);

  async function submit() {
    if (!ready) return;
    setError("");
    if (form.engine === "other") {
      saveAskReason("engine");
      nav("/ask");
      return;
    }
    setBusy(true);
    try {
      const { rates } = await loadRates();
      const price = parseAmount(form.price);
      const result = calc({
        price,
        currency: form.currency,
        cc: parseAmount(form.cc),
        power: Number(form.power),
        powerUnit: form.powerUnit,
        year: Number(form.year),
        month: Number(form.month),
        engine: form.engine,
        firstCar: form.firstCar,
        city: form.city,
        rates,
      });
      if (!result.ok) {
        saveAskReason(result.reason);
        nav("/ask");
        return;
      }
      saveResult({
        input: {
          price,
          currency: form.currency,
          cc: parseAmount(form.cc),
          power: Number(form.power),
          powerUnit: form.powerUnit,
          year: Number(form.year),
          month: Number(form.month),
          engine: form.engine,
          firstCar: form.firstCar,
          city: form.city,
          rates,
        },
        result,
      });
      nav("/result");
    } catch (e) {
      setError(e instanceof Error ? e.message : "не получилось посчитать");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title="Калькулятор" onBack={() => nav("/")}>
      <label className="label">Стоимость авто</label>
      <input
        className="field"
        inputMode="decimal"
        placeholder="Введите сумму"
        value={formatAmountInput(form.price)}
        onChange={(e) => patch({ price: formatAmountInput(e.target.value) })}
      />
      <div className="mt-2 mb-4">
        <Chips
          value={form.currency}
          onChange={(currency: Currency) => patch({ currency })}
          options={[
            { id: "KRW", label: "KRW" },
            { id: "USD", label: "USD" },
            { id: "EUR", label: "EUR" },
            { id: "RUB", label: "RUB" },
          ]}
        />
      </div>

      <label className="label">Объём, см³</label>
      <input
        className="field mb-4"
        inputMode="numeric"
        placeholder="Например, 1 998"
        value={formatAmountInput(form.cc)}
        onChange={(e) => patch({ cc: formatAmountInput(e.target.value) })}
      />

      <label className="label">Мощность</label>
      <div className="power-row">
        <input
          className="field"
          inputMode="decimal"
          placeholder="Введите значение"
          value={form.power}
          onChange={(e) => patch({ power: e.target.value.replace(",", ".") })}
        />
        <Chips
          nowrap
          value={form.powerUnit}
          onChange={(powerUnit: PowerUnit) => patch({ powerUnit })}
          options={[
            { id: "hp", label: "л.с." },
            { id: "kw", label: "кВт" },
          ]}
        />
      </div>

      <label className="label">Год и месяц выпуска</label>
      <div className="flex gap-2 mb-4">
        <Dropdown
          placeholder="Год"
          value={form.year}
          onChange={(year) => patch({ year })}
          options={years.map((y) => ({ value: String(y), label: String(y) }))}
        />
        <Dropdown
          placeholder="Месяц"
          value={form.month}
          onChange={(month) => patch({ month })}
          options={MONTHS.map((name, i) => ({ value: String(i + 1), label: name }))}
        />
      </div>

      <label className="label">Тип двигателя</label>
      <div className="mb-4">
        <Chips
          value={form.engine}
          onChange={(engine: Engine) => patch({ engine })}
          options={[
            { id: "petrol", label: "Бензин" },
            { id: "diesel", label: "Дизель" },
            { id: "other", label: "Другое" },
          ]}
        />
      </div>

      <div className="label flex items-center gap-1">
        Первое авто за 12 месяцев
        <button
          type="button"
          aria-label="Что это значит"
          className="p-0.5 text-[#50565E]"
          onClick={() => setFirstHint(true)}
        >
          <Info size={14} />
        </button>
      </div>
      {firstHint && (
        <div className="modal-back" onClick={() => setFirstHint(false)}>
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="first-car-title"
          >
            <h2 id="first-car-title" className="font-display text-[18px] font-semibold m-0 mb-2">
              Первое авто за 12 месяцев
            </h2>
            <p className="text-[14px] text-[#50565E] leading-relaxed m-0 mb-4">
              «Да» — льготный утиль 3 400 ₽ (до 3 лет) или 5 200 ₽ (3–5 лет). «Нет» — в итог идёт полный коммерческий утиль.
            </p>
            <button type="button" className="btn-primary" onClick={() => setFirstHint(false)}>
              Понятно
            </button>
          </div>
        </div>
      )}
      <div className="mb-4">
        <Chips
          value={form.firstCar ? "yes" : "no"}
          onChange={(v) => patch({ firstCar: v === "yes" })}
          options={[
            { id: "yes", label: "Да" },
            { id: "no", label: "Нет" },
          ]}
        />
      </div>

      <label className="label">Город доставки</label>
      <div className="mb-5">
        <Chips
          value={form.city}
          onChange={(city: City) => patch({ city })}
          options={[
            { id: "vladivostok", label: "Владивосток" },
            { id: "other", label: "Другой город" },
          ]}
        />
      </div>

      <Consent checked={form.pd} onChange={(pd) => patch({ pd })} />
      {error && <p className="text-[#c0392b] text-sm mt-3 mb-0">{error}</p>}
      <button className="btn-primary mt-5" disabled={!ready || busy} onClick={submit}>
        {busy ? "Считаем…" : "Посчитать"}
      </button>
    </Screen>
  );
}
