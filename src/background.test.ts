import { beforeEach, describe, expect, it, vi } from "vitest";

const loadBackground = async () => {
  vi.resetModules();
  await import("./background");
};

beforeEach(async () => {
  await loadBackground();
});

describe("open_switcher command", () => {
  const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

  it("opens a popup window when no switcher is open", async () => {
    const { chrome, fireCommand } = globalThis.__chromeMock;
    fireCommand("open_switcher");
    await flush();
    expect(chrome.windows.create).toHaveBeenCalledTimes(1);
    const call = (chrome.windows.create as ReturnType<typeof vi.fn>).mock.calls[0]?.[0];
    expect(call.type).toBe("popup");
    expect(call.url).toContain("src/switcher/index.html");
  });

  it("focuses an existing popup instead of creating a duplicate", async () => {
    const mock = globalThis.__chromeMock;
    const { chrome } = mock;
    mock.state.windows.push({
      id: 99,
      tabs: [{ url: chrome.runtime.getURL("src/switcher/index.html") } as chrome.tabs.Tab],
    } as chrome.windows.Window);
    mock.fireCommand("open_switcher");
    await flush();
    expect(chrome.windows.create).not.toHaveBeenCalled();
    expect(chrome.windows.update).toHaveBeenCalledWith(99, { focused: true });
  });

  it("ignores unrelated commands", async () => {
    const { chrome, fireCommand } = globalThis.__chromeMock;
    fireCommand("not-our-command");
    await flush();
    expect(chrome.windows.create).not.toHaveBeenCalled();
  });
});

describe("onMessage routing", () => {
  it("returns load payload with tabs/history/bookmarks", async () => {
    const { sendMessageDirect, state } = globalThis.__chromeMock;
    state.tabs = [
      {
        id: 1,
        url: "https://example.com",
        windowId: 1,
        title: "Ex",
        active: false,
        index: 0,
        highlighted: false,
        pinned: false,
        incognito: false,
        selected: false,
        discarded: false,
        autoDiscardable: true,
        groupId: -1,
      } as chrome.tabs.Tab,
    ];
    const resp = (await sendMessageDirect({ type: "load" })) as {
      tabs: unknown[];
      history: unknown[];
      bookmarks: unknown[];
    };
    expect(resp.tabs).toHaveLength(1);
    expect(resp.history).toEqual([]);
    expect(resp.bookmarks).toEqual([]);
  });

  it("activateTab calls tabs.update + windows.update", async () => {
    const mock = globalThis.__chromeMock;
    mock.state.tabs.push({
      id: 7,
      url: "https://example.com",
      windowId: 3,
    } as chrome.tabs.Tab);
    mock.state.windows.push({ id: 3 } as chrome.windows.Window);
    const resp = await mock.sendMessageDirect({ type: "activateTab", tabId: 7, windowId: 3 });
    expect(resp).toEqual({ ok: true });
    expect(mock.chrome.tabs.update).toHaveBeenCalledWith(7, { active: true });
    expect(mock.chrome.windows.update).toHaveBeenCalledWith(3, { focused: true });
  });

  it("openUrl forwards the url and active flag", async () => {
    const mock = globalThis.__chromeMock;
    const resp = await mock.sendMessageDirect({
      type: "openUrl",
      url: "https://x.test",
      active: false,
    });
    expect(resp).toEqual({ ok: true });
    expect(mock.chrome.tabs.create).toHaveBeenCalledWith({
      url: "https://x.test",
      active: false,
    });
  });
});
