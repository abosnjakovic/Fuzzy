import type { SearchItem } from "../types";

const HISTORY_LIMIT = 500;
const HISTORY_LOOKBACK_DAYS = 60;

export const getTabs = async (): Promise<SearchItem[]> => {
  const tabs = await chrome.tabs.query({});
  const ownPrefix = chrome.runtime.getURL("");
  return tabs
    .filter((t) => t.id !== undefined && t.url && !t.url.startsWith(ownPrefix))
    .map((t) => ({
      id: `tab-${t.id}`,
      kind: "tab" as const,
      title: t.title?.trim() || t.url || "Untitled",
      url: t.url!,
      subtitle: t.url,
      tabId: t.id,
      windowId: t.windowId,
      favIconUrl: t.favIconUrl,
    }));
};

export const getHistory = async (query = ""): Promise<SearchItem[]> => {
  const startTime = Date.now() - HISTORY_LOOKBACK_DAYS * 24 * 60 * 60 * 1000;
  const results = await chrome.history.search({
    text: query,
    startTime,
    maxResults: HISTORY_LIMIT,
  });
  return results
    .filter((r) => r.url && r.title)
    .map((r) => ({
      id: `history-${r.id}`,
      kind: "history" as const,
      title: r.title!.trim(),
      url: r.url!,
      subtitle: r.url,
      visitCount: r.visitCount,
      lastVisitTime: r.lastVisitTime,
    }));
};

export const getBookmarks = async (): Promise<SearchItem[]> => {
  const tree = await chrome.bookmarks.getTree();
  const out: SearchItem[] = [];
  const walk = (nodes: chrome.bookmarks.BookmarkTreeNode[], folder: string) => {
    for (const n of nodes) {
      if (n.url) {
        out.push({
          id: `bookmark-${n.id}`,
          kind: "bookmark",
          title: n.title?.trim() || n.url,
          url: n.url,
          subtitle: folder || n.url,
          folder,
        });
      } else if (n.children) {
        const next = folder ? `${folder} / ${n.title}` : n.title;
        walk(n.children, next);
      }
    }
  };
  walk(tree, "");
  return out;
};
