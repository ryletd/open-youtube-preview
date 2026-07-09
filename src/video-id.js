(function () {
  const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{6,}$/;

  function normalizeVideoId(value) {
    if (!value) {
      return null;
    }

    const candidate = String(value).trim();
    return VIDEO_ID_PATTERN.test(candidate) ? candidate : null;
  }

  function getFirstPathSegment(pathname, prefix) {
    if (!pathname.startsWith(prefix)) {
      return null;
    }

    return normalizeVideoId(pathname.slice(prefix.length).split("/")[0]);
  }

  function getYouTubeVideoIdFromUrl(rawUrl, baseUrl) {
    if (!rawUrl) {
      return null;
    }

    let url;
    try {
      url = new URL(rawUrl, baseUrl || "https://www.youtube.com");
    } catch {
      return null;
    }

    const host = url.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      return normalizeVideoId(url.pathname.split("/").filter(Boolean)[0]);
    }

    if (host.endsWith("ytimg.com")) {
      return (
        getFirstPathSegment(url.pathname, "/vi/") ||
        getFirstPathSegment(url.pathname, "/vi_webp/")
      );
    }

    if (!host.endsWith("youtube.com")) {
      return null;
    }

    if (url.pathname === "/watch") {
      return normalizeVideoId(url.searchParams.get("v"));
    }

    return (
      getFirstPathSegment(url.pathname, "/shorts/") ||
      getFirstPathSegment(url.pathname, "/embed/") ||
      getFirstPathSegment(url.pathname, "/live/")
    );
  }

  function getYouTubeVideoIdFromElement(element) {
    let current = element;

    while (current && current !== document.documentElement) {
      if (current.href) {
        const id = getYouTubeVideoIdFromUrl(current.href, document.location.href);
        if (id) {
          return id;
        }
      }

      if (current.src) {
        const id = getYouTubeVideoIdFromUrl(current.src, document.location.href);
        if (id) {
          return id;
        }
      }

      const linkedVideo = current.querySelector?.(
        'a[href*="/watch?v="], a[href^="/shorts/"], a[href*="/shorts/"]',
      );
      if (linkedVideo?.href) {
        const id = getYouTubeVideoIdFromUrl(linkedVideo.href, document.location.href);
        if (id) {
          return id;
        }
      }

      const thumbnail = current.querySelector?.('img[src*="ytimg.com"]');
      if (thumbnail?.src) {
        const id = getYouTubeVideoIdFromUrl(thumbnail.src, document.location.href);
        if (id) {
          return id;
        }
      }

      current = current.parentElement;
    }

    return getYouTubeVideoIdFromUrl(document.location.href);
  }

  function choosePreviewVideoId({ pageUrl, contextVideoId }) {
    return getYouTubeVideoIdFromUrl(pageUrl) || normalizeVideoId(contextVideoId);
  }

  globalThis.YouTubePreview = {
    choosePreviewVideoId,
    getYouTubeVideoIdFromElement,
    getYouTubeVideoIdFromUrl,
  };
})();
