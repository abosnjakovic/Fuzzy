import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LoadResponse, SearchItem } from "../types";
import { App } from "./main";

const tab = (id: number, title: string, url: string): SearchItem => ({
  id: `tab-${id}`,
  kind: "tab",
  title,
  url,
  subtitle: url,
  tabId: id,
  windowId: 1,
});

const bookmark = (id: string, title: string, url: string): SearchItem => ({
  id: `bookmark-${id}`,
  kind: "bookmark",
  title,
  url,
  subtitle: url,
});

const stubLoad = (resp: LoadResponse) => {
  const sendMessage = vi.fn(
    (msg: unknown, cb?: (r: unknown) => void) =>
      new Promise<unknown>((resolve) => {
        if ((msg as { type: string }).type === "load") {
          cb?.(resp);
          resolve(resp);
        } else {
          cb?.({ ok: true });
          resolve({ ok: true });
        }
      }),
  );
  globalThis.__chromeMock.chrome.runtime.sendMessage = sendMessage;
  return sendMessage;
};

const closeSpy = () => {
  const close = vi.fn();
  vi.spyOn(window, "close").mockImplementation(close);
  return close;
};

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

describe("App switcher", () => {
  it("renders items returned by the load message", async () => {
    stubLoad({
      tabs: [tab(1, "Hacker News", "https://news.ycombinator.com")],
      bookmarks: [bookmark("b1", "GitHub", "https://github.com")],
      history: [],
    });
    render(<App />);
    expect(await screen.findByText("Hacker News")).toBeInTheDocument();
    expect(screen.getByText("GitHub")).toBeInTheDocument();
  });

  it("activates a tab when its jump key is pressed", async () => {
    const send = stubLoad({
      tabs: [tab(1, "First", "https://first.test"), tab(2, "Second", "https://second.test")],
      bookmarks: [],
      history: [],
    });
    closeSpy();
    render(<App />);
    await screen.findByText("First");
    fireEvent.keyDown(window, { key: "f" });
    await waitFor(() => {
      const matched = (send as ReturnType<typeof vi.fn>).mock.calls.some(
        ([msg]) =>
          (msg as { type?: string; tabId?: number; windowId?: number }).type === "activateTab" &&
          (msg as { tabId?: number }).tabId === 1 &&
          (msg as { windowId?: number }).windowId === 1,
      );
      expect(matched).toBe(true);
    });
  });

  it("space enters search mode and filters by typed query", async () => {
    stubLoad({
      tabs: [tab(1, "Apple", "https://apple.test"), tab(2, "Banana", "https://banana.test")],
      bookmarks: [],
      history: [],
    });
    render(<App />);
    await screen.findByText("Apple");
    fireEvent.keyDown(window, { key: " " });
    const input = screen.getByPlaceholderText(/search tabs/i) as HTMLInputElement;
    fireEvent.input(input, { target: { value: "Banana" } });
    await waitFor(() => {
      expect(screen.queryByText("Apple")).not.toBeInTheDocument();
      expect(screen.getByText("Banana")).toBeInTheDocument();
    });
  });

  it("Esc from search clears query and returns to jump mode", async () => {
    stubLoad({
      tabs: [tab(1, "Tab One", "https://one.test")],
      bookmarks: [],
      history: [],
    });
    render(<App />);
    await screen.findByText("Tab One");
    fireEvent.keyDown(window, { key: " " });
    const input = screen.getByPlaceholderText(/search tabs/i) as HTMLInputElement;
    fireEvent.input(input, { target: { value: "abc" } });
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/press space to search/i)).toBeInTheDocument();
    });
  });

  it("Esc from jump mode closes the window", async () => {
    stubLoad({ tabs: [], bookmarks: [], history: [] });
    const close = closeSpy();
    render(<App />);
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/press space to search/i)).toBeInTheDocument();
    });
    fireEvent.keyDown(window, { key: "Escape" });
    expect(close).toHaveBeenCalled();
  });

  it("Alt+1 activates the first item in either mode", async () => {
    const send = stubLoad({
      tabs: [tab(1, "Alpha", "https://alpha.test"), tab(2, "Beta", "https://beta.test")],
      bookmarks: [],
      history: [],
    });
    closeSpy();
    render(<App />);
    await screen.findByText("Alpha");
    fireEvent.keyDown(window, { key: "1", altKey: true });
    await waitFor(() => {
      const matched = (send as ReturnType<typeof vi.fn>).mock.calls.some(
        ([msg]) =>
          (msg as { type?: string; tabId?: number }).type === "activateTab" &&
          (msg as { tabId?: number }).tabId === 1,
      );
      expect(matched).toBe(true);
    });
  });
});
