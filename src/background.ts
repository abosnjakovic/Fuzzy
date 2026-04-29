import { activateTab, openUrl } from "./lib/actions";
import { getBookmarks, getHistory, getTabs } from "./lib/sources";
import type { BackgroundRequest, LoadResponse } from "./types";

const SWITCHER_URL = chrome.runtime.getURL("src/switcher/index.html");
const POPUP_WIDTH = 720;
const POPUP_HEIGHT = 480;

const openSwitcher = async () => {
  const existing = await chrome.windows.getAll({ populate: true, windowTypes: ["popup"] });
  const already = existing.find((w) => w.tabs?.some((t) => t.url?.startsWith(SWITCHER_URL)));
  if (already?.id !== undefined) {
    await chrome.windows.update(already.id, { focused: true });
    return;
  }

  const current = await chrome.windows.getCurrent().catch(() => null);
  const area =
    current && current.left !== undefined && current.top !== undefined
      ? {
          left: current.left,
          top: current.top,
          width: current.width ?? 1440,
          height: current.height ?? 900,
        }
      : { left: 0, top: 0, width: 1440, height: 900 };
  const left = Math.round(area.left + (area.width - POPUP_WIDTH) / 2);
  const top = Math.round(area.top + (area.height - POPUP_HEIGHT) / 3);

  await chrome.windows.create({
    url: SWITCHER_URL,
    type: "popup",
    width: POPUP_WIDTH,
    height: POPUP_HEIGHT,
    left,
    top,
    focused: true,
  });
};

chrome.commands.onCommand.addListener((command) => {
  if (command === "open_switcher") openSwitcher();
});

chrome.action.onClicked.addListener(() => {
  openSwitcher();
});

chrome.runtime.onMessage.addListener((msg: BackgroundRequest, _sender, sendResponse) => {
  if (msg.type === "load") {
    Promise.all([getTabs(), getHistory(""), getBookmarks()])
      .then(([tabs, history, bookmarks]) => {
        const response: LoadResponse = { tabs, history, bookmarks };
        sendResponse(response);
      })
      .catch(() => sendResponse({ tabs: [], history: [], bookmarks: [] } satisfies LoadResponse));
    return true;
  }

  if (msg.type === "activateTab") {
    activateTab(msg.tabId, msg.windowId).then(() => sendResponse({ ok: true }));
    return true;
  }

  if (msg.type === "openUrl") {
    openUrl(msg.url, msg.active ?? true).then(() => sendResponse({ ok: true }));
    return true;
  }

  return false;
});
