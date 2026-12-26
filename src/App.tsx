import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AskManagerPage } from "./pages/AskManager";
import { CalculatorPage } from "./pages/Calculator";
import { ResultPage } from "./pages/Result";
import { StartPage } from "./pages/Start";
import { SuccessPage } from "./pages/Success";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StartPage />} />
        <Route path="/calc" element={<CalculatorPage />} />
        <Route path="/result" element={<ResultPage />} />
        <Route path="/ask" element={<AskManagerPage />} />
        <Route path="/success" element={<SuccessPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
