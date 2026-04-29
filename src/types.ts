export type ItemKind = "tab" | "history" | "bookmark" | "search";

export interface SearchItem {
  id: string;
  kind: ItemKind;
  title: string;
  url: string;
  subtitle?: string;
  tabId?: number;
  windowId?: number;
  favIconUrl?: string;
  visitCount?: number;
  lastVisitTime?: number;
  folder?: string;
}

export type BackgroundRequest =
  | { type: "load" }
  | { type: "activateTab"; tabId: number; windowId: number }
  | { type: "openUrl"; url: string; active?: boolean };

export interface LoadResponse {
  tabs: SearchItem[];
  history: SearchItem[];
  bookmarks: SearchItem[];
}

export type Preferences = {
  searchEngine: "google" | "duckduckgo" | "bing";
};
