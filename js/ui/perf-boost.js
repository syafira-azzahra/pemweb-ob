(function optimizePageLoad() {
  // 1. Tambahkan preconnect ke CDN eksternal agar koneksi tidak memblokir render awal (FCP/LCP)
  const origins = [
    "https://fonts.googleapis.com",
    "https://fonts.gstatic.com",
    "https://unpkg.com",
    "https://api.open-meteo.com",
    "https://api.bigdatacloud.net"
  ];

  origins.forEach((href) => {
    if (!document.querySelector(`link[rel="preconnect"][href="${href}"]`)) {
      const link = document.createElement("link");
      link.rel = "preconnect";
      link.href = href;
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    }
  });

  // 2. Pastikan seluruh script eksternal non-module memakai defer agar tidak render-blocking
  document.querySelectorAll("script[src]").forEach((sc) => {
    if (sc.type !== "module" && !sc.async) {
      sc.defer = true;
    }
  });

  // 3. Optimasi seluruh gambar agar lazy-load dan async-decode tanpa menahan render teks utama
  const optimizeImages = () => {
    document.querySelectorAll("img").forEach((img) => {
      if (!img.hasAttribute("loading")) img.setAttribute("loading", "lazy");
      if (!img.hasAttribute("decoding")) img.setAttribute("decoding", "async");
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", optimizeImages, { once: true });
  } else {
    optimizeImages();
  }
})();