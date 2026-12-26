import { telegramInitData, telegramUser } from "./telegram";

export type LeadKind = "calc_tks" | "calc_markup" | "question" | "engine" | "age";

export type LeadBody = {
  kind: LeadKind;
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

export const LEAD_FAIL = "Что-то не сработало, попробуйте ещё раз";

export async function sendLead(body: LeadBody): Promise<void> {
  const res = await fetch("/api/leads", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      ...body,
      initData: telegramInitData(),
      telegram: telegramUser(),
    }),
  });
  if (!res.ok) throw new Error("lead");
}
