import type Fuse from "fuse.js";
import { render } from "preact";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import { searchSuggestion } from "../lib/actions";
import { buildIndex, rank } from "../lib/ranker";
import type { LoadResponse, SearchItem } from "../types";

const MAX_VISIBLE = 50;
const JUMP_KEYS = [
  "f",
  "j",
  "d",
  "k",
  "s",
  "l",
  "a",
  ";",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "0",
];
const JUMP_KEY_LABEL: Record<string, string> = { ";": ";" };
const JUMP_KEY_INDEX = new Map(JUMP_KEYS.map((k, i) => [k, i]));

type Mode = "jump" | "search";

export const App = () => {
  const [items, setItems] = useState<SearchItem[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [mode, setMode] = useState<Mode>("jump");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<Fuse<SearchItem> | null>(null);

  useEffect(() => {
    chrome.runtime.sendMessage({ type: "load" }, (resp: LoadResponse) => {
      const all = dedupe([...resp.tabs, ...resp.bookmarks, ...resp.history]);
      setItems(all);
      indexRef.current = buildIndex(all);
    });
  }, []);

  useEffect(() => {
    if (mode === "search") inputRef.current?.focus();
    else inputRef.current?.blur();
  }, [mode]);

  const ranked = useMemo(() => {
    if (!indexRef.current) return items;
    return rank(indexRef.current, items, query);
  }, [items, query]);

  const visible = useMemo(() => {
    const base = ranked.slice(0, MAX_VISIBLE);
    const q = query.trim();
    return q ? [searchSuggestion(q), ...base] : base;
  }, [ranked, query]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: query is the trigger; reset must run on every change.
  useEffect(() => {
    setSelected(0);
  }, [query]);

  useEffect(() => {
    const row = listRef.current?.querySelector<HTMLDivElement>(`[data-idx="${selected}"]`);
    row?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  const activate = async (item: SearchItem, forceNewTab = false) => {
    if (
      item.kind === "tab" &&
      item.tabId !== undefined &&
      item.windowId !== undefined &&
      !forceNewTab
    ) {
      await chrome.runtime.sendMessage({
        type: "activateTab",
        tabId: item.tabId,
        windowId: item.windowId,
      });
    } else {
      await chrome.runtime.sendMessage({ type: "openUrl", url: item.url, active: true });
    }
    window.close();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      if (mode === "search") {
        setMode("jump");
        setQuery("");
      } else {
        window.close();
      }
      return;
    }
    if (e.key === "ArrowDown" || (e.ctrlKey && e.key === "n")) {
      e.preventDefault();
      setSelected((s) => Math.min(s + 1, visible.length - 1));
      return;
    }
    if (e.key === "ArrowUp" || (e.ctrlKey && e.key === "p")) {
      e.preventDefault();
      setSelected((s) => Math.max(s - 1, 0));
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const item = visible[selected];
      if (item) activate(item, e.metaKey || e.ctrlKey);
      return;
    }
    if (e.altKey && /^[1-9]$/.test(e.key)) {
      e.preventDefault();
      const idx = Number.parseInt(e.key, 10) - 1;
      const item = visible[idx];
      if (item) activate(item);
      return;
    }
    if (mode === "jump") {
      if (e.key === " ") {
        e.preventDefault();
        setMode("search");
        return;
      }
      if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        const idx = JUMP_KEY_INDEX.get(e.key);
        if (idx !== undefined) {
          e.preventDefault();
          const item = visible[idx];
          if (item) activate(item);
        }
      }
    }
  };

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const badgeFor = (i: number): string => {
    if (mode === "jump" && i < JUMP_KEYS.length) {
      const k = JUMP_KEYS[i];
      return JUMP_KEY_LABEL[k] ?? k;
    }
    if (i < 9) return `⌥${i + 1}`;
    return "";
  };

  return (
    <>
      <input
        ref={inputRef}
        class={`search ${mode === "jump" ? "dim" : ""}`}
        placeholder={
          mode === "jump"
            ? "Press space to search · f j d k s l a ; 1-0 to jump"
            : "Search tabs, bookmarks, history, or the web…"
        }
        value={query}
        onInput={(e) => setQuery((e.target as HTMLInputElement).value)}
        readOnly={mode === "jump"}
      />
      <div class="list" ref={listRef}>
        {visible.length === 0 ? (
          <div class="empty">No results</div>
        ) : (
          visible.map((item, i) => (
            <div
              key={item.id}
              class={`row ${i === selected ? "selected" : ""}`}
              data-idx={i}
              onMouseEnter={() => setSelected(i)}
              onClick={() => activate(item)}
            >
              <div class="badge">{badgeFor(i)}</div>
              <div class="favicon">{renderFavicon(item)}</div>
              <div class="meta">
                <div class="title">{item.title}</div>
                <div class="subtitle">{item.subtitle}</div>
              </div>
              <div class="kind">{item.kind}</div>
            </div>
          ))
        )}
      </div>
      <div class="footer">
        {mode === "jump" ? (
          <>
            <span>
              <kbd>f j d k s l a ;</kbd> <kbd>1–0</kbd> jump
            </span>
            <span>
              <kbd>space</kbd> search
            </span>
            <span>
              <kbd>↵</kbd> open top · <kbd>⌘↵</kbd> new tab
            </span>
            <span>
              <kbd>esc</kbd> close
            </span>
          </>
        ) : (
          <>
            <span>
              <kbd>↵</kbd> open · <kbd>⌘↵</kbd> new tab
            </span>
            <span>
              <kbd>⌥1</kbd>–<kbd>⌥9</kbd> jump
            </span>
            <span>
              <kbd>esc</kbd> back to jump mode
            </span>
          </>
        )}
      </div>
    </>
  );
};

const renderFavicon = (item: SearchItem) => {
  if (item.kind === "search") return "⌕";
  if (item.kind === "bookmark") return "★";
  if (item.favIconUrl) return <img src={item.favIconUrl} alt="" />;
  const host = safeHost(item.url);
  if (host) {
    return (
      <img
        src={`https://www.google.com/s2/favicons?domain=${host}&sz=32`}
        alt=""
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = "none";
        }}
      />
    );
  }
  return "•";
};

const safeHost = (url: string): string | null => {
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
};

const dedupe = (items: SearchItem[]): SearchItem[] => {
  const seen = new Set<string>();
  const out: SearchItem[] = [];
  for (const item of items) {
    const key = `${item.kind === "tab" ? "tab:" : "url:"}${item.url}`;
    if (item.kind === "tab") {
      seen.add(`url:${item.url}`);
      out.push(item);
      continue;
    }
    if (seen.has(`url:${item.url}`) || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
};

const root = document.getElementById("root");
if (root) render(<App />, root);
