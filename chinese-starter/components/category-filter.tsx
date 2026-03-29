import { CATEGORIES, Category } from "@/types/content";

interface CategoryFilterProps {
  selected: Category | "All";
  onSelect: (category: Category | "All") => void;
}

export function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  const options: Array<Category | "All"> = ["All", ...CATEGORIES];

  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {options.map((category) => {
        const active = selected === category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelect(category)}
            className={`whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium transition ${
              active
                ? "chip-active"
                : "bg-[#f8fbf8] text-[#5f7268] ring-1 ring-[#d0ddd4] hover:text-[#2e4b3d]"
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}

