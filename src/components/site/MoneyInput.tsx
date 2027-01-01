import { useLayoutEffect, useRef, type ChangeEvent, type InputHTMLAttributes } from "react";
import { formatIndianNumber } from "@/lib/finance";
import { Input } from "@/components/ui/input";

export const parseMoneyInput = (value: string) => Number(value.replace(/,/g, ""));

export function MoneyInput({ value, onChange, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> & {
  value: string;
  onChange: (value: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const caretDigits = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (caretDigits.current === null || !ref.current) return;
    const target = caretDigits.current;
    let digits = 0;
    let position = 0;
    while (position < value.length && digits < target) {
      if (/\d/.test(value.charAt(position))) digits++;
      position++;
    }
    ref.current.setSelectionRange(position, position);
    caretDigits.current = null;
  }, [value]);

  const change = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const raw = input.value.replace(/\D/g, "");
    caretDigits.current = input.value.slice(0, input.selectionStart ?? input.value.length).replace(/\D/g, "").length;
    onChange(raw ? formatIndianNumber(Number(raw)) : "");
  };

  return <Input {...props} ref={ref} type="text" inputMode="numeric" value={value} onChange={change} />;
}
