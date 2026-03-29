import { CATEGORIES, Category, ContentItem, ContentType } from "@/types/content";

export function getAllItems(items: ContentItem[]): ContentItem[] {
  return [...items].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function filterByType(items: ContentItem[], type: ContentType | "all"): ContentItem[] {
  if (type === "all") {
    return items;
  }
  return items.filter((item) => item.type === type);
}

export function filterByCategory(items: ContentItem[], category: Category | "All"): ContentItem[] {
  if (category === "All") {
    return items;
  }
  return items.filter((item) => item.category === category);
}

export function searchItems(items: ContentItem[], query: string): ContentItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return items;
  }

  return items.filter((item) => {
    const haystack = [item.chinese, item.pinyin, item.english, item.example, item.exampleEnglish]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function getCategories(): readonly Category[] {
  return CATEGORIES;
}

