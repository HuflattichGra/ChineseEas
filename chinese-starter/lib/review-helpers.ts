import { ContentItem } from "@/types/content";
import { ReviewQuestion } from "@/types/review";

function shuffle<T>(arr: T[]): T[] {
  const clone = [...arr];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

export function getReviewCandidates(items: ContentItem[], candidateIds: string[]): ContentItem[] {
  const set = new Set(candidateIds);
  return shuffle(items.filter((item) => set.has(item.id))).slice(0, 10);
}

export function buildMcqQuestion(item: ContentItem, allItems: ContentItem[]): ReviewQuestion {
  const wrongChoices = shuffle(
    allItems
      .filter((candidate) => candidate.id !== item.id)
      .map((candidate) => candidate.english),
  ).slice(0, 3);

  const choices = shuffle([item.english, ...wrongChoices]);

  return {
    id: `mcq_${item.id}`,
    itemId: item.id,
    mode: "mcq",
    prompt: item.chinese,
    choices,
    correctAnswer: item.english,
  };
}

