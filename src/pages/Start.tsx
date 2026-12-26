import { useNavigate } from "react-router-dom";
import { LogoMark, Wordmark } from "../components/LogoMark";
import { prefetchRates } from "../lib/cbr";
import { saveAskReason } from "../lib/session";

export function StartPage() {
  const nav = useNavigate();
  prefetchRates();
  return (
    <div className="page flex items-center">
      <div className="sheet w-full flex flex-col items-center text-center px-6 py-10">
        <LogoMark size={84} />
        <Wordmark />
        <h1 className="font-display text-[28px] font-semibold leading-tight mt-7 mb-3">
          Рады видеть снова
        </h1>
        <p className="text-[15px] text-[#50565E] leading-relaxed m-0">
          Заполните данные для расчёта — сумма будет уже с учётом доставки,
          растаможки и утильсбора. Помните, что курс валют — переменная. Удачи!
        </p>
        <button className="btn-primary mt-8" onClick={() => nav("/calc")}>
          Калькулятор
        </button>
        <button
          className="btn-outline mt-3"
          onClick={() => {
            saveAskReason("question");
            nav("/ask");
          }}
        >
          Вопрос менеджеру
        </button>
        <p className="text-[12px] text-[#8A9098] mt-6 mb-0">Расчёт не является офертой</p>
      </div>
    </div>
  );
}
