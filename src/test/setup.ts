import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/preact";
import { afterEach, beforeEach, vi } from "vitest";
import { createChromeMock, createDefaultState } from "./chrome-mock";

declare global {
  // eslint-disable-next-line no-var
  var __chromeMock: ReturnType<typeof createChromeMock>;
}

beforeEach(() => {
  const mock = createChromeMock(createDefaultState());
  globalThis.__chromeMock = mock;
  vi.stubGlobal("chrome", mock.chrome);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
