import { useNavigate } from "react-router-dom";
import { Wordmark } from "../components/LogoMark";

export function SuccessPage() {
  const nav = useNavigate();
  return (
    <div className="page flex items-center">
      <div className="sheet w-full flex flex-col items-center text-center px-6 py-10">
        <div
          className="flex items-center justify-center rounded-full bg-[#23262B] text-white"
          style={{ width: 72, height: 72, fontSize: 32 }}
        >
          ✓
        </div>
        <Wordmark />
        <h1 className="font-display text-[28px] font-semibold leading-tight mt-6 mb-3">
          Заявка
          <br />
          отправлена
        </h1>
        <p className="text-[15px] text-[#50565E] leading-relaxed m-0">
          Менеджер получил запрос и вернётся с ответом в ближайшее время. Если он,
          конечно, не спит — офис в Южной Корее, и наше время может отличаться от
          вашего.
        </p>
        <p className="mt-4 mb-8 font-medium">Спасибо!</p>
        <button className="btn-outline" onClick={() => nav("/")}>
          На главную
        </button>
      </div>
    </div>
  );
}
