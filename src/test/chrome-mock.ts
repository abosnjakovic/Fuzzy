import { vi } from "vitest";

export interface ChromeMockState {
  tabs: chrome.tabs.Tab[];
  history: chrome.history.HistoryItem[];
  bookmarkTree: chrome.bookmarks.BookmarkTreeNode[];
  windows: chrome.windows.Window[];
  extensionUrl: string;
}

export const createDefaultState = (): ChromeMockState => ({
  tabs: [],
  history: [],
  bookmarkTree: [],
  windows: [],
  extensionUrl: "chrome-extension://test-extension-id/",
});

export type ChromeMock = ReturnType<typeof createChromeMock>;

export const createChromeMock = (state: ChromeMockState = createDefaultState()) => {
  const messageListeners: Array<
    (msg: unknown, sender: unknown, sendResponse: (r: unknown) => void) => boolean | undefined
  > = [];
  const commandListeners: Array<(command: string) => void> = [];
  const actionListeners: Array<() => void> = [];

  const chromeMock = {
    runtime: {
      getURL: vi.fn((path: string) => `${state.extensionUrl}${path.replace(/^\//, "")}`),
      sendMessage: vi.fn(
        (msg: unknown, cb?: (response: unknown) => void) =>
          new Promise<unknown>((resolve) => {
            const sendResponse = (r: unknown) => {
              cb?.(r);
              resolve(r);
            };
            for (const listener of messageListeners) {
              const keepAlive = listener(msg, {}, sendResponse);
              if (keepAlive === true) return;
            }
            sendResponse(undefined);
          }),
      ),
      onMessage: {
        addListener: vi.fn(
          (
            fn: (
              msg: unknown,
              sender: unknown,
              sendResponse: (r: unknown) => void,
            ) => boolean | undefined,
          ) => {
            messageListeners.push(fn);
          },
        ),
      },
    },
    tabs: {
      query: vi.fn(async () => state.tabs),
      update: vi.fn(async (tabId: number, props: { active?: boolean }) => {
        const tab = state.tabs.find((t) => t.id === tabId);
        if (tab && props.active !== undefined) tab.active = props.active;
        return tab as chrome.tabs.Tab;
      }),
      create: vi.fn(async (props: { url?: string; active?: boolean }) => {
        const newTab: chrome.tabs.Tab = {
          id: state.tabs.length + 100,
          url: props.url ?? "",
          active: props.active ?? true,
          windowId: 1,
          index: state.tabs.length,
          highlighted: false,
          pinned: false,
          incognito: false,
          selected: false,
          discarded: false,
          autoDiscardable: true,
          groupId: -1,
        } as chrome.tabs.Tab;
        state.tabs.push(newTab);
        return newTab;
      }),
    },
    history: {
      search: vi.fn(async () => state.history),
    },
    bookmarks: {
      getTree: vi.fn(async () => state.bookmarkTree),
    },
    windows: {
      create: vi.fn(async (props: chrome.windows.CreateData) => {
        const win = { id: state.windows.length + 1, ...props } as chrome.windows.Window;
        state.windows.push(win);
        return win;
      }),
      update: vi.fn(async (windowId: number, props: { focused?: boolean }) => {
        const win = state.windows.find((w) => w.id === windowId);
        if (win && props.focused !== undefined) win.focused = props.focused;
        return win as chrome.windows.Window;
      }),
      getAll: vi.fn(async () => state.windows),
      getCurrent: vi.fn(async () => state.windows[0] ?? null),
      remove: vi.fn(async (windowId: number) => {
        const idx = state.windows.findIndex((w) => w.id === windowId);
        if (idx >= 0) state.windows.splice(idx, 1);
      }),
    },
    commands: {
      onCommand: {
        addListener: vi.fn((fn: (command: string) => void) => {
          commandListeners.push(fn);
        }),
      },
    },
    action: {
      onClicked: {
        addListener: vi.fn((fn: () => void) => {
          actionListeners.push(fn);
        }),
      },
    },
  };

  return {
    chrome: chromeMock,
    state,
    fireCommand: (command: string) => {
      for (const fn of commandListeners) fn(command);
    },
    fireAction: () => {
      for (const fn of actionListeners) fn();
    },
    sendMessageDirect: (msg: unknown) =>
      new Promise<unknown>((resolve) => {
        for (const listener of messageListeners) {
          const keepAlive = listener(msg, {}, resolve);
          if (keepAlive === true) return;
        }
        resolve(undefined);
      }),
  };
};
