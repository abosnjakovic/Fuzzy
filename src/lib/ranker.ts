import Fuse from "fuse.js";
import type { SearchItem } from "../types";

const KIND_BOOST: Record<SearchItem["kind"], number> = {
  tab: 0,
  history: 0.15,
  bookmark: 0.1,
  search: 0.5,
};

export const buildIndex = (items: SearchItem[]) =>
  new Fuse(items, {
    keys: [
      { name: "title", weight: 0.6 },
      { name: "url", weight: 0.25 },
      { name: "subtitle", weight: 0.15 },
    ],
    threshold: 0.4,
    ignoreLocation: true,
    includeScore: true,
    shouldSort: true,
    minMatchCharLength: 1,
  });

export const rank = (index: Fuse<SearchItem>, items: SearchItem[], query: string): SearchItem[] => {
  const trimmed = query.trim();
  if (!trimmed) return sortByKind(items);
  return index
    .search(trimmed)
    .map((r) => ({ item: r.item, score: (r.score ?? 1) + KIND_BOOST[r.item.kind] }))
    .sort((a, b) => a.score - b.score)
    .map((r) => r.item);
};

const KIND_ORDER: Record<SearchItem["kind"], number> = {
  tab: 0,
  bookmark: 1,
  history: 2,
  search: 3,
};

const sortByKind = (items: SearchItem[]): SearchItem[] =>
  [...items].sort((a, b) => {
    const k = KIND_ORDER[a.kind] - KIND_ORDER[b.kind];
    if (k !== 0) return k;
    if (a.kind === "history" && b.kind === "history") {
      return (b.lastVisitTime ?? 0) - (a.lastVisitTime ?? 0);
    }
    return a.title.localeCompare(b.title);
  });
