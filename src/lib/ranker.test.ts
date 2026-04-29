import { describe, expect, it } from "vitest";
import type { SearchItem } from "../types";
import { buildIndex, rank } from "./ranker";

const item = (
  overrides: Partial<SearchItem> & Pick<SearchItem, "id" | "kind" | "title" | "url">,
): SearchItem =>
  ({
    ...overrides,
  }) as SearchItem;

describe("rank", () => {
  it("ranks an exact title match above a partial one", () => {
    const items: SearchItem[] = [
      item({ id: "a", kind: "tab", title: "Documentation", url: "https://docs.example.com" }),
      item({ id: "b", kind: "tab", title: "Doctor Who", url: "https://drwho.example.com" }),
    ];
    const result = rank(buildIndex(items), items, "Documentation");
    expect(result[0].id).toBe("a");
  });

  it("prefers tabs over bookmarks over history at equivalent fuzzy score", () => {
    const items: SearchItem[] = [
      item({ id: "h", kind: "history", title: "GitHub", url: "https://github.com" }),
      item({ id: "b", kind: "bookmark", title: "GitHub", url: "https://github.com" }),
      item({ id: "t", kind: "tab", title: "GitHub", url: "https://github.com" }),
    ];
    const result = rank(buildIndex(items), items, "GitHub");
    expect(result.map((r) => r.id)).toEqual(["t", "b", "h"]);
  });

  it("falls back to tab → bookmark → history (recency) when query is empty", () => {
    const items: SearchItem[] = [
      item({ id: "h-old", kind: "history", title: "Old", url: "https://old", lastVisitTime: 1 }),
      item({ id: "h-new", kind: "history", title: "New", url: "https://new", lastVisitTime: 100 }),
      item({ id: "b", kind: "bookmark", title: "BM", url: "https://bm" }),
      item({ id: "t", kind: "tab", title: "Tab", url: "https://tab" }),
    ];
    const result = rank(buildIndex(items), items, "");
    expect(result.map((r) => r.id)).toEqual(["t", "b", "h-new", "h-old"]);
  });

  it("returns no results when no fuzzy match exists for the query", () => {
    const items: SearchItem[] = [
      item({ id: "a", kind: "tab", title: "Hello", url: "https://example.com" }),
    ];
    const result = rank(buildIndex(items), items, "zzzzzzzzzzzz");
    expect(result).toEqual([]);
  });
});
