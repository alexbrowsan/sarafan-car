export function Consent({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-2.5 text-[13px] leading-snug">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-4 h-4 accent-[#23262B]"
      />
      <span>
        Согласен на обработку{" "}
        <span className="underline">персональных данных</span>
      </span>
    </label>
  );
}
