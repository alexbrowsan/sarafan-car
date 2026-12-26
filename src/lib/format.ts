export function money(n: number): string {
  return (
    new Intl.NumberFormat("ru-RU", {
      maximumFractionDigits: n % 1 === 0 ? 0 : 2,
    }).format(n) + " ₽"
  );
}

export function parseAmount(raw: string): number {
  const n = Number(raw.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

export function formatAmountInput(raw: string): string {
  const cleaned = raw.replace(/\s/g, "").replace(",", ".");
  if (cleaned === "") return "";
  const [intPart = "", fracRaw] = cleaned.split(".");
  const intDigits = intPart.replace(/\D/g, "");
  if (!intDigits && !cleaned.includes(".")) return "";
  const intFmt = (intDigits || "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  if (!cleaned.includes(".")) return intFmt;
  const frac = (fracRaw ?? "").replace(/\D/g, "").slice(0, 2);
  return frac.length ? `${intFmt},${frac}` : `${intFmt},`;
}
