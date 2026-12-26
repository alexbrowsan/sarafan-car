import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Consent } from "../components/Consent";
import { Screen } from "../components/Screen";
import { money } from "../lib/format";
import { loadResult } from "../lib/session";
import { telegramUser } from "../lib/telegram";

function Row({
  label,
  value,
  muted,
  accent,
}: {
  label: string;
  value: string;
  muted?: boolean;
  accent?: boolean;
}) {
  return (
    <div
      className="flex justify-between items-center py-2.5 border-b border-[#EEE]"
      style={{ color: muted ? "#8A9098" : "#23262B", fontWeight: accent ? 700 : 400 }}
    >
      <span className="flex items-center gap-1.5 text-[14px]">
        {accent && (
          <span className="inline-block w-2 h-2 rounded-sm bg-[#81D8D0]" />
        )}
        {label}
      </span>
      <span className="text-[14px]">{value}</span>
    </div>
  );
}

export function ResultPage() {
  const nav = useNavigate();
  const data = loadResult();
  const [question, setQuestion] = useState("");
  const [phone, setPhone] = useState("");
  const [pd, setPd] = useState(true);

  if (!data) return <Navigate to="/calc" replace />;
  const { result, input } = data;

  function send() {
    if (!pd) return;
    console.log("LEAD", {
      type: "calc",
      scheme: result.scheme,
      input,
      result,
      question,
      phone,
      telegram: telegramUser(),
    });
    nav("/success");
  }

  return (
    <Screen title="Расчёт" onBack={() => nav("/calc")}>
      <div className="rounded-2xl border border-[#EEE] text-center py-5 px-4 mb-3">
        <div className="text-[12px] tracking-[0.14em] text-[#8A9098] font-display">ИТОГО</div>
        <div className="font-display text-[32px] font-semibold leading-none mt-2">
          {money(result.total)}
        </div>
        <div className="text-[12px] text-[#8A9098] mt-2">Расчёт не является офертой</div>
      </div>

      <div className="rounded-2xl border border-[#EEE] px-4 py-1 mb-3">
        <Row label="Стоимость авто в ₽" value={money(result.costRub)} />
        {result.scheme === "tks" ? (
          <>
            <Row label="Пошлина" value={money(result.duty)} />
            <Row label="Таможенный сбор" value={money(result.fee)} />
            {result.utilPreferential > 0 ? (
              <Row label="Утильсбор льготный" value={money(result.utilInTotal)} accent />
            ) : (
              <Row label="Утильсбор" value={money(result.utilInTotal)} />
            )}
            {result.utilPreferential > 0 && (
              <Row
                label="Утильсбор при перепродаже"
                value={money(result.utilResale)}
                muted
              />
            )}
            <Row label="Услуги компании" value={money(result.companyRub)} />
            <Row label="Курс 1 200 $" value={money(result.usdExtraRub)} />
            <Row label="Доставка" value={money(result.deliveryRub)} />
          </>
        ) : (
          <>
            <Row label="+25% от цены" value={money(result.markup25Rub)} />
            <Row label="Курс 1 200 $" value={money(result.usdExtraRub)} />
            <Row label="Услуги компании" value={money(result.companyRub)} />
            <Row label="Утильсбор полный" value={money(result.utilInTotal)} />
          </>
        )}
      </div>

      <div className="rounded-2xl border border-[#EEE] px-4 py-4">
        <label className="label">Вопрос менеджеру</label>
        <textarea
          className="field min-h-[72px] resize-none"
          placeholder="Напишите ваш вопрос..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <label className="label mt-3">Телефон</label>
        <input
          className="field"
          placeholder="+7 (___) ___-__-__"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <p className="text-[12px] text-[#8A9098] mt-1 mb-3">Необязательно</p>
        <Consent checked={pd} onChange={setPd} />
        <button className="btn-primary mt-4" disabled={!pd} onClick={send}>
          Отправить менеджеру
        </button>
      </div>
    </Screen>
  );
}
