import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

const fieldClass =
  "w-full rounded-[3px] border border-[#DFE1E6] bg-white px-2 py-1.5 text-sm text-[#172B4D] outline-none placeholder:text-[#A5ADBA] focus:border-[#4C9AFF] focus:ring-2 focus:ring-[#4C9AFF]/30 disabled:bg-[#F4F5F7]";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Input({ label, hint, error, id, className = "", ...props }: InputProps) {
  const inputId = id || props.name;
  return (
    <label className="flex w-full flex-col gap-1 text-sm">
      {label ? (
        <span className="font-semibold text-[#172B4D]">{label}</span>
      ) : null}
      <input id={inputId} className={`${fieldClass} ${className}`} {...props} />
      {error ? <span className="text-xs text-[#DE350B]">{error}</span> : null}
      {!error && hint ? (
        <span className="text-xs text-[#5E6C84]">{hint}</span>
      ) : null}
    </label>
  );
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function TextArea({
  label,
  hint,
  error,
  id,
  className = "",
  ...props
}: TextAreaProps) {
  const inputId = id || props.name;
  return (
    <label className="flex w-full flex-col gap-1 text-sm">
      {label ? (
        <span className="font-semibold text-[#172B4D]">{label}</span>
      ) : null}
      <textarea
        id={inputId}
        className={`${fieldClass} min-h-24 resize-y ${className}`}
        {...props}
      />
      {error ? <span className="text-xs text-[#DE350B]">{error}</span> : null}
      {!error && hint ? (
        <span className="text-xs text-[#5E6C84]">{hint}</span>
      ) : null}
    </label>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function Select({
  label,
  hint,
  error,
  id,
  options,
  className = "",
  ...props
}: SelectProps) {
  const inputId = id || props.name;
  return (
    <label className="flex w-full flex-col gap-1 text-sm">
      {label ? (
        <span className="font-semibold text-[#172B4D]">{label}</span>
      ) : null}
      <select id={inputId} className={`${fieldClass} ${className}`} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <span className="text-xs text-[#DE350B]">{error}</span> : null}
      {!error && hint ? (
        <span className="text-xs text-[#5E6C84]">{hint}</span>
      ) : null}
    </label>
  );
}
