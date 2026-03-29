export const CATEGORIES = [
  "Greetings",
  "Relationship",
  "Food",
  "Daily Needs",
  "Feelings",
  "Family",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type ContentType = "word" | "phrase";

export interface PhraseBreakdownToken {
  token: string;
  meaning: string;
  note?: string;
}

export interface ContentItem {
  id: string;
  type: ContentType;
  chinese: string;
  pinyin: string;
  english: string;
  category: Category;
  audioUrl?: string;
  example?: string;
  exampleEnglish?: string;
  breakdown?: PhraseBreakdownToken[];
  difficulty: 1 | 2 | 3;
  sortOrder: number;
}

