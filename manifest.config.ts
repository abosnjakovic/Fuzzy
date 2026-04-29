import { defineManifest } from "@crxjs/vite-plugin";
import pkg from "./package.json";

export default defineManifest({
  manifest_version: 3,
  name: "Fuzzy",
  description: pkg.description,
  version: pkg.version,
  minimum_chrome_version: "120",
  background: {
    service_worker: "src/background.ts",
    type: "module",
  },
  permissions: ["tabs", "history", "bookmarks", "storage"],
  action: {
    default_title: "Open Fuzzy",
  },
  commands: {
    open_switcher: {
      suggested_key: {
        default: "Alt+Space",
        mac: "Alt+Space",
      },
      description: "Open Fuzzy switcher",
    },
  },
  icons: {
    "16": "public/icons/icon-16.png",
    "32": "public/icons/icon-32.png",
    "48": "public/icons/icon-48.png",
    "128": "public/icons/icon-128.png",
  },
  web_accessible_resources: [
    {
      resources: ["src/switcher/index.html"],
      matches: ["<all_urls>"],
    },
  ],
});
