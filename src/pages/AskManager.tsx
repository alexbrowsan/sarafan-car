import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Consent } from "../components/Consent";
import { LogoMark, Wordmark } from "../components/LogoMark";
import { Screen } from "../components/Screen";
import { loadAskReason, loadForm } from "../lib/session";
import { telegramUser } from "../lib/telegram";

export function AskManagerPage() {
  const nav = useNavigate();
  const reason = loadAskReason();
  const [question, setQuestion] = useState("");
  const [phone, setPhone] = useState("");
  const [pd, setPd] = useState(true);

  const hint =
    reason === "engine"
      ? "Калькулятор считает только бензин и дизель. Напишите, что за авто — менеджер ответит."
      : reason === "age"
        ? "Авто старше 5 лет пока считаем вручную. Напишите данные — менеджер ответит."
        : "Напишите вопрос — менеджер ответит в ближайшее время. Офис в Южной Корее, поэтому время ответа может отличаться.";

  function send() {
    if (!pd || !question.trim()) return;
    console.log("LEAD", {
      type: reason,
      question,
      phone,
      form: loadForm(),
      telegram: telegramUser(),
    });
    nav("/success");
  }

  return (
    <Screen title="Вопрос менеджеру" onBack={() => nav(-1)}>
      <div className="flex flex-col items-center text-center mb-5">
        <LogoMark size={72} />
        <Wordmark />
        <p className="text-[14px] text-[#50565E] leading-relaxed mt-3 mb-0">{hint}</p>
      </div>
      <label className="label">Ваш вопрос</label>
      <textarea
        className="field min-h-[96px] resize-none mb-3"
        placeholder="Ваш вопрос"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />
      <label className="label">Телефон</label>
      <input
        className="field"
        placeholder="+7 (___) ___-__-__"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <p className="text-[12px] text-[#8A9098] mt-1 mb-3">Необязательно</p>
      <Consent checked={pd} onChange={setPd} />
      <button className="btn-primary mt-4" disabled={!pd || !question.trim()} onClick={send}>
        Отправить
      </button>
    </Screen>
  );
}
