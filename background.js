importScripts("src/video-id.js");

const MENU_ID = "open-youtube-preview";

function createContextMenu() {
  chrome.contextMenus.remove(MENU_ID, () => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: "Open preview",
      contexts: ["all"],
      documentUrlPatterns: ["*://*.youtube.com/*"],
    });
  });
}

function openPreview(videoId, openerTabId) {
  if (!videoId) {
    return;
  }

  chrome.tabs.create({
    url: `https://i3.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
    openerTabId,
  });
}

chrome.runtime.onInstalled.addListener(createContextMenu);
chrome.runtime.onStartup.addListener(createContextMenu);

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab?.id) {
    return;
  }

  const pageVideoId = globalThis.YouTubePreview.getYouTubeVideoIdFromUrl(
    tab.url || info.pageUrl,
  );
  if (pageVideoId) {
    openPreview(pageVideoId, tab.id);
    return;
  }

  chrome.tabs.sendMessage(tab.id, { type: "get-video-id-for-preview" }, (response) => {
    const fallbackVideoId = globalThis.YouTubePreview.getYouTubeVideoIdFromUrl(
      info.linkUrl || info.srcUrl || info.pageUrl,
    );
    const videoId = response?.videoId || fallbackVideoId;

    openPreview(videoId, tab.id);
  });
});
