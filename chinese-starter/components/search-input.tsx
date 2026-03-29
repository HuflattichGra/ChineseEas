interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchInput({ value, onChange, placeholder = "Search" }: SearchInputProps) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl border border-[#cfe0d5] bg-[#f8fbf8] px-4 py-3 text-sm text-[var(--ink)] outline-none ring-0 transition placeholder:text-[#8ca096] focus:border-[#8fb4a2] focus:bg-white"
      aria-label={placeholder}
    />
  );
}

