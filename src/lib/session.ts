import type { CalcInput, CalcOk, City, Currency, Engine, PowerUnit } from "./calc";

export type FormDraft = {
  price: string;
  currency: Currency;
  cc: string;
  power: string;
  powerUnit: PowerUnit;
  year: string;
  month: string;
  engine: Engine;
  firstCar: boolean;
  city: City;
  pd: boolean;
};

export const emptyForm = (): FormDraft => ({
  price: "",
  currency: "KRW",
  cc: "",
  power: "",
  powerUnit: "hp",
  year: "",
  month: "",
  engine: "petrol",
  firstCar: true,
  city: "vladivostok",
  pd: false,
});

export type ResultSession = {
  input: CalcInput;
  result: CalcOk;
};

export type AskReason = "question" | "engine" | "age";

const FORM = "sarafan-form";
const RESULT = "sarafan-result";
const ASK = "sarafan-ask";

export function saveForm(form: FormDraft) {
  sessionStorage.setItem(FORM, JSON.stringify(form));
}

export function loadForm(): FormDraft {
  try {
    const raw = sessionStorage.getItem(FORM);
    return raw ? { ...emptyForm(), ...JSON.parse(raw) } : emptyForm();
  } catch {
    return emptyForm();
  }
}

export function saveResult(data: ResultSession) {
  sessionStorage.setItem(RESULT, JSON.stringify(data));
}

export function loadResult(): ResultSession | null {
  try {
    const raw = sessionStorage.getItem(RESULT);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAskReason(reason: AskReason) {
  sessionStorage.setItem(ASK, reason);
}

export function loadAskReason(): AskReason {
  return (sessionStorage.getItem(ASK) as AskReason) || "question";
}
