let lastContextVideoId = null;
let lastContextAt = 0;

document.addEventListener(
  "contextmenu",
  (event) => {
    lastContextVideoId = globalThis.YouTubePreview.getYouTubeVideoIdFromElement(event.target);
    lastContextAt = Date.now();
  },
  true,
);

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "get-video-id-for-preview") {
    return false;
  }

  const recentContextVideoId = Date.now() - lastContextAt < 5000 ? lastContextVideoId : null;

  sendResponse({
    videoId:
      globalThis.YouTubePreview.choosePreviewVideoId({
        pageUrl: document.location.href,
        contextVideoId: recentContextVideoId,
      }) || null,
  });

  return false;
});
