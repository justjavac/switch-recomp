(function () {
  var KEY = "sr-consent-v1";
  var stored = null;
  try {
    stored = window.localStorage.getItem(KEY);
  } catch {}
  var granted = stored === "granted";

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = window.gtag || gtag;
  window.gtag("consent", "default", {
    ad_storage: granted ? "granted" : "denied",
    ad_user_data: granted ? "granted" : "denied",
    ad_personalization: granted ? "granted" : "denied",
    analytics_storage: granted ? "granted" : "denied",
    wait_for_update: 500,
  });

  function loadBaidu() {
    if (window.__srBaiduLoaded) return;
    window.__srBaiduLoaded = true;
    window._hmt = window._hmt || [];
    var hm = document.createElement("script");
    hm.src = "https://hm.baidu.com/hm.js?e6f7459b4813cf43e6e3cfa3c22c81e3";
    hm.async = true;
    var s = document.getElementsByTagName("script")[0];
    if (s && s.parentNode) s.parentNode.insertBefore(hm, s);
    else document.head.appendChild(hm);
  }

  if (granted) loadBaidu();

  function apply(value) {
    try {
      window.localStorage.setItem(KEY, value);
    } catch {}
    window.gtag("consent", "update", {
      ad_storage: value,
      ad_user_data: value,
      ad_personalization: value,
      analytics_storage: value,
    });
    if (value === "granted") loadBaidu();
  }

  function showBanner() {
    if (document.getElementById("sr-consent")) return;
    var el = document.createElement("div");
    el.id = "sr-consent";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Cookie 与广告同意");
    el.style.cssText =
      "position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:720px;margin:0 auto;background:#0a0a0a;color:#ededed;border:1px solid #333;border-radius:16px;padding:16px 18px;box-shadow:0 18px 50px rgba(0,0,0,.55);font:13px/1.7 system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif;";
    el.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between"><p style="margin:0;flex:1 1 340px;color:#c9c9c9">本站使用 Cookie 展示广告并衡量访问情况，以便持续维护项目索引。你可以选择接受全部 Cookie，或仅允许站点运行所必需的存储。详情见 <a href="/privacy" style="color:#3291ff">隐私政策</a>。</p><div style="display:flex;gap:8px;flex:0 0 auto"><button type="button" id="sr-consent-reject" style="padding:8px 14px;border-radius:9px;border:1px solid #3a3a3a;background:transparent;color:#ededed;font-size:12.5px;cursor:pointer">仅必要</button><button type="button" id="sr-consent-accept" style="padding:8px 14px;border-radius:9px;border:0;background:linear-gradient(135deg,#3291ff,#a78bfa);color:#fff;font-size:12.5px;font-weight:600;cursor:pointer">接受全部</button></div></div>';
    document.body.appendChild(el);
    document.getElementById("sr-consent-accept").onclick = function () {
      apply("granted");
      el.remove();
    };
    document.getElementById("sr-consent-reject").onclick = function () {
      apply("denied");
      el.remove();
    };
  }

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!target || !target.closest) return;
    var trigger = target.closest("[data-consent-reset]");
    if (!trigger) return;
    event.preventDefault();
    window.gtag("consent", "update", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "denied",
    });
    try {
      window.localStorage.removeItem(KEY);
    } catch {}
    window.location.reload();
  });

  if (stored === "granted" || stored === "denied") return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", showBanner);
  } else {
    showBanner();
  }
})();
