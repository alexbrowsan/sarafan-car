import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { LogoMark } from "./LogoMark";

export function Screen({
  title,
  onBack,
  children,
  widePad = false,
}: {
  title?: string;
  onBack?: () => void;
  children: ReactNode;
  widePad?: boolean;
}) {
  return (
    <div className="page">
      {title && (
        <div className="flex items-center justify-between px-2 pb-2 pt-1">
          <button
            type="button"
            onClick={onBack}
            aria-label="Назад"
            className="w-10 h-10 flex items-center justify-center"
          >
            <ChevronLeft size={28} />
          </button>
          <h1 className="font-display text-[18px] font-semibold m-0">{title}</h1>
          <LogoMark size={36} />
        </div>
      )}
      <div className="sheet" style={widePad ? { paddingTop: 28 } : undefined}>
        {children}
      </div>
    </div>
  );
}
