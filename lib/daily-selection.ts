import { ContentItem } from "@/types/content";
import { TodayState } from "@/types/progress";

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function rotatePick<T>(arr: T[], count: number, seed: number): T[] {
  if (arr.length <= count) {
    return [...arr];
  }

  const result: T[] = [];
  let index = seed % arr.length;

  while (result.length < count) {
    const next = arr[index % arr.length];
    if (!result.includes(next)) {
      result.push(next);
    }
    index += 1;
  }

  return result;
}

export function selectDailyItems(items: ContentItem[], date: string): Pick<TodayState, "dailyWordIds" | "dailyPhraseId"> {
  const words = items.filter((item) => item.type === "word").sort((a, b) => a.sortOrder - b.sortOrder);
  const phrases = items.filter((item) => item.type === "phrase").sort((a, b) => a.sortOrder - b.sortOrder);
  const seed = hashString(date);

  const dailyWords = rotatePick(words, 3, seed).map((item) => item.id);
  const dailyPhrase = rotatePick(phrases, 1, seed + 11)[0]?.id ?? phrases[0]?.id ?? "";

  return {
    dailyWordIds: dailyWords,
    dailyPhraseId: dailyPhrase,
  };
}

export function buildTodayState(items: ContentItem[], date: string): TodayState {
  const { dailyWordIds, dailyPhraseId } = selectDailyItems(items, date);
  return {
    date,
    dailyWordIds,
    dailyPhraseId,
    completedIds: [],
  };
}

