(() => {
  const prefetchedPages = new Set();
  const prefetchedImages = new Set();
  const hoverTimers = new WeakMap();
  const HOVER_DELAY_MS = 120;

  function isSameOrigin(url) {
    try {
      return new URL(url, window.location.href).origin === window.location.origin;
    } catch {
      return false;
    }
  }

  function isPostLink(anchor) {
    if (!anchor || !anchor.getAttribute) return false;
    const rawHref = anchor.getAttribute("href");
    if (!rawHref || rawHref.startsWith("#")) return false;

    const resolved = new URL(rawHref, window.location.href);
    return (
      resolved.origin === window.location.origin &&
      resolved.pathname.includes("/posts/") &&
      resolved.pathname.endsWith(".html")
    );
  }

  function prefetchDocument(url) {
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.as = "document";
    link.href = url;
    document.head.appendChild(link);
  }

  function prefetchImage(url) {
    if (prefetchedImages.has(url)) return;
    prefetchedImages.add(url);

    const hint = document.createElement("link");
    hint.rel = "prefetch";
    hint.as = "image";
    hint.href = url;
    document.head.appendChild(hint);

    const img = new Image();
    img.decoding = "async";
    img.src = url;
  }

  function parseAndPrefetchImages(pageUrl, html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    doc.querySelectorAll("img[src]").forEach((imgEl) => {
      const src = imgEl.getAttribute("src");
      if (!src) return;
      const absolute = new URL(src, pageUrl).href;
      prefetchImage(absolute);
    });
  }

  function prefetchPageAssets(href) {
    const pageUrl = new URL(href, window.location.href).href;
    if (!isSameOrigin(pageUrl) || prefetchedPages.has(pageUrl)) return;
    prefetchedPages.add(pageUrl);

    prefetchDocument(pageUrl);

    fetch(pageUrl, { credentials: "same-origin" })
      .then((res) => (res.ok ? res.text() : ""))
      .then((html) => {
        if (!html) return;
        parseAndPrefetchImages(pageUrl, html);
      })
      .catch(() => {
        // Prefetch is best-effort only; avoid noisy errors.
      });
  }

  function schedulePrefetch(anchor) {
    clearScheduledPrefetch(anchor);
    const timerId = window.setTimeout(() => {
      prefetchPageAssets(anchor.href);
      hoverTimers.delete(anchor);
    }, HOVER_DELAY_MS);
    hoverTimers.set(anchor, timerId);
  }

  function clearScheduledPrefetch(anchor) {
    const timerId = hoverTimers.get(anchor);
    if (timerId) {
      window.clearTimeout(timerId);
      hoverTimers.delete(anchor);
    }
  }

  function attachLinkPrefetch(anchor) {
    anchor.addEventListener("mouseenter", () => schedulePrefetch(anchor));
    anchor.addEventListener("mouseleave", () => clearScheduledPrefetch(anchor));
    anchor.addEventListener("focus", () => prefetchPageAssets(anchor.href));
    anchor.addEventListener("touchstart", () => prefetchPageAssets(anchor.href), {
      passive: true,
      once: true,
    });
  }

  function init() {
    document.querySelectorAll("a[href]").forEach((anchor) => {
      if (isPostLink(anchor)) attachLinkPrefetch(anchor);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();

