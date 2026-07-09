import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../src/video-id.js", import.meta.url), "utf8");
const sandbox = {
  URL,
  globalThis: {},
};
vm.createContext(sandbox);
vm.runInContext(source, sandbox);

const { choosePreviewVideoId, getYouTubeVideoIdFromUrl } = sandbox.globalThis.YouTubePreview;

describe("getYouTubeVideoIdFromUrl", () => {
  test("extracts video id from a watch URL", () => {
    expect(getYouTubeVideoIdFromUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
      "dQw4w9WgXcQ",
    );
  });

  test("extracts video id from the current watch URL in the address bar", () => {
    expect(getYouTubeVideoIdFromUrl("https://www.youtube.com/watch?v=B-GNPbs3CBE")).toBe(
      "B-GNPbs3CBE",
    );
  });

  test("extracts video id from the current watch URL before playlist parameters", () => {
    expect(
      getYouTubeVideoIdFromUrl(
        "https://www.youtube.com/watch?v=k-O9h3XX0GA&list=RDk-O9h3XX0GA&start_radio=1",
      ),
    ).toBe("k-O9h3XX0GA");
  });

  test("extracts video id from a shorts URL", () => {
    expect(getYouTubeVideoIdFromUrl("https://www.youtube.com/shorts/aqz-KE-bpKQ")).toBe(
      "aqz-KE-bpKQ",
    );
  });

  test("extracts video id from a ytimg thumbnail URL", () => {
    expect(
      getYouTubeVideoIdFromUrl("https://i.ytimg.com/vi_webp/jNQXAC9IVRw/maxresdefault.webp"),
    ).toBe("jNQXAC9IVRw");
  });

  test("ignores non-video URLs", () => {
    expect(getYouTubeVideoIdFromUrl("https://www.youtube.com/feed/subscriptions")).toBeNull();
  });
});

describe("choosePreviewVideoId", () => {
  test("prefers the address bar video id over the context menu video id", () => {
    expect(
      choosePreviewVideoId({
        pageUrl: "https://www.youtube.com/watch?v=addressBarId",
        contextVideoId: "contextMenuId",
      }),
    ).toBe("addressBarId");
  });

  test("falls back to the context menu video id when the address bar has no video id", () => {
    expect(
      choosePreviewVideoId({
        pageUrl: "https://www.youtube.com/feed/subscriptions",
        contextVideoId: "contextMenuId",
      }),
    ).toBe("contextMenuId");
  });
});
