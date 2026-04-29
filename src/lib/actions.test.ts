import { describe, expect, it } from "vitest";
import { activateTab, openUrl, searchSuggestion } from "./actions";

describe("searchSuggestion", () => {
  it("encodes the query and selects the right base URL per engine", () => {
    expect(searchSuggestion("hello world", "google").url).toBe(
      "https://www.google.com/search?q=hello%20world",
    );
    expect(searchSuggestion("a&b", "duckduckgo").url).toBe("https://duckduckgo.com/?q=a%26b");
    expect(searchSuggestion("c d", "bing").url).toBe("https://www.bing.com/search?q=c%20d");
  });

  it("falls back to google when the engine is unknown", () => {
    const result = searchSuggestion("query", "yahoo");
    expect(result.url).toContain("google.com");
  });

  it("returns a SearchItem with kind=search", () => {
    const result = searchSuggestion("foo", "google");
    expect(result).toMatchObject({
      kind: "search",
      title: 'Search for "foo"',
      subtitle: "Open google search",
    });
  });
});

describe("activateTab", () => {
  it("calls tabs.update with active and windows.update with focused", async () => {
    const { chrome } = globalThis.__chromeMock;
    globalThis.__chromeMock.state.tabs.push({
      id: 42,
      url: "https://example.com",
      windowId: 9,
    } as chrome.tabs.Tab);
    globalThis.__chromeMock.state.windows.push({ id: 9 } as chrome.windows.Window);
    await activateTab(42, 9);
    expect(chrome.tabs.update).toHaveBeenCalledWith(42, { active: true });
    expect(chrome.windows.update).toHaveBeenCalledWith(9, { focused: true });
  });
});

describe("openUrl", () => {
  it("creates a new tab with the given url, defaulting to active=true", async () => {
    const { chrome } = globalThis.__chromeMock;
    await openUrl("https://example.com");
    expect(chrome.tabs.create).toHaveBeenCalledWith({ url: "https://example.com", active: true });
  });

  it("respects an explicit active=false", async () => {
    const { chrome } = globalThis.__chromeMock;
    await openUrl("https://example.com", false);
    expect(chrome.tabs.create).toHaveBeenCalledWith({ url: "https://example.com", active: false });
  });
});
