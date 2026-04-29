import type { SearchItem } from "../types";

const SEARCH_URLS: Record<string, (q: string) => string> = {
  google: (q) => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
  duckduckgo: (q) => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
  bing: (q) => `https://www.bing.com/search?q=${encodeURIComponent(q)}`,
};

export const searchSuggestion = (query: string, engine = "google"): SearchItem => {
  const url = (SEARCH_URLS[engine] ?? SEARCH_URLS.google)(query);
  return {
    id: `search-${query}`,
    kind: "search",
    title: `Search for "${query}"`,
    subtitle: `Open ${engine} search`,
    url,
  };
};

export const activateTab = async (tabId: number, windowId: number): Promise<void> => {
  await chrome.tabs.update(tabId, { active: true });
  await chrome.windows.update(windowId, { focused: true });
};

export const openUrl = async (url: string, active = true): Promise<void> => {
  await chrome.tabs.create({ url, active });
};

export const copyText = async (text: string): Promise<void> => {
  await navigator.clipboard.writeText(text);
};
