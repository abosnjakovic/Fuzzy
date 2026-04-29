import { describe, expect, it } from "vitest";
import { getBookmarks, getHistory, getTabs } from "./sources";

const tab = (id: number, url: string, extra: Partial<chrome.tabs.Tab> = {}): chrome.tabs.Tab =>
  ({
    id,
    url,
    title: extra.title ?? `Title ${id}`,
    windowId: extra.windowId ?? 1,
    active: false,
    index: id,
    highlighted: false,
    pinned: false,
    incognito: false,
    selected: false,
    discarded: false,
    autoDiscardable: true,
    groupId: -1,
    ...extra,
  }) as chrome.tabs.Tab;

describe("getTabs", () => {
  it("filters out tabs whose url points at the extension itself", async () => {
    const state = globalThis.__chromeMock.state;
    state.tabs = [
      tab(1, "https://example.com"),
      tab(2, `${state.extensionUrl}src/switcher/index.html`),
      tab(3, "https://news.ycombinator.com"),
    ];
    const result = await getTabs();
    expect(result.map((r) => r.tabId)).toEqual([1, 3]);
    expect(result[0].kind).toBe("tab");
    expect(result[0].id).toBe("tab-1");
  });

  it("falls back to url when title is empty", async () => {
    globalThis.__chromeMock.state.tabs = [tab(7, "https://example.com", { title: "" })];
    const [item] = await getTabs();
    expect(item.title).toBe("https://example.com");
  });
});

describe("getHistory", () => {
  it("returns shape with kind=history and drops items missing url or title", async () => {
    globalThis.__chromeMock.state.history = [
      { id: "h1", url: "https://a.com", title: "A", visitCount: 3, lastVisitTime: 1 },
      { id: "h2", url: "https://b.com", title: "", visitCount: 1, lastVisitTime: 2 },
      { id: "h3", url: "", title: "no url", visitCount: 1, lastVisitTime: 3 },
    ] as chrome.history.HistoryItem[];
    const items = await getHistory("");
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      id: "history-h1",
      kind: "history",
      title: "A",
      url: "https://a.com",
      visitCount: 3,
    });
  });
});

describe("getBookmarks", () => {
  it("recurses folders and carries the folder path on each leaf", async () => {
    globalThis.__chromeMock.state.bookmarkTree = [
      {
        id: "0",
        title: "",
        children: [
          {
            id: "1",
            title: "Bookmarks Bar",
            children: [
              { id: "2", title: "Hacker News", url: "https://news.ycombinator.com" },
              {
                id: "3",
                title: "Dev",
                children: [{ id: "4", title: "GitHub", url: "https://github.com" }],
              },
            ],
          },
        ],
      },
    ] as chrome.bookmarks.BookmarkTreeNode[];

    const items = await getBookmarks();
    expect(items.map((i) => ({ title: i.title, folder: i.folder }))).toEqual([
      { title: "Hacker News", folder: "Bookmarks Bar" },
      { title: "GitHub", folder: "Bookmarks Bar / Dev" },
    ]);
    expect(items.every((i) => i.kind === "bookmark")).toBe(true);
  });
});
