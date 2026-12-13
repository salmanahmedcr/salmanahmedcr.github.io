(() => {
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const toolIndex = [
    ["PDF tools", "/pdf-tools.html", "pdf compress merge split convert word ocr protect unlock"],
    ["Image tools", "/image-tools.html", "image converter editor resize compress crop jpg png webp"],
    ["Unit converter", "/unit-converter.html", "meter feet kg lbs currency calculator"],
    ["Document converter", "/document-converter.html", "json csv xml excel markdown text pdf"],
    ["Fun tools", "/fun-tools.html", "coin dice wheel random caption flags"],
    ["Developer tools", "/developer-tools.html", "json formatter regex base64 dns whois uuid"],
    ["Audio video converter", "/audio-video-converter.html", "mp4 mp3 video gif audio zip"],
    ["Remove Duplicate Lines", "/tools/remove-duplicate-lines.html", "remove duplicate lines, duplicate line remover, unique lines online"],
    ["Text to Slug", "/tools/text-to-slug.html", "text to slug, slug generator, SEO URL slug"],
    ["Lorem Ipsum Generator", "/tools/lorem-ipsum-generator.html", "lorem ipsum generator, placeholder text generator"],
    ["Find and Replace", "/tools/find-and-replace.html", "find and replace online, text replace tool"],
    ["Date Difference Calculator", "/tools/date-difference-calculator.html", "date difference calculator, days between dates"],
    ["Countdown Timer", "/tools/countdown-timer.html", "countdown timer, time until date calculator"],
    ["Working Days Calculator", "/tools/working-days-calculator.html", "working days calculator, business days calculator"],
    ["HEX RGB Converter", "/tools/hex-rgb-converter.html", "hex to rgb, rgb to hex, color converter"],
    ["Palette Generator", "/tools/palette-generator.html", "palette generator, color palette generator"],
    ["Gradient Generator", "/tools/gradient-generator.html", "gradient generator, CSS gradient generator"],
    ["Contrast Checker", "/tools/contrast-checker.html", "contrast checker, WCAG contrast checker"],
    ["Number to Words", "/tools/number-to-words.html", "number to words, convert number to words"],
    ["Roman Numeral Converter", "/tools/roman-numeral-converter.html", "roman numeral converter, number to roman"],
    ["Binary Hex Decimal Converter", "/tools/binary-hex-decimal-converter.html", "binary to decimal, hex to decimal, number base converter"],
    ["JWT Decoder", "/tools/jwt-decoder.html", "JWT decoder, decode JWT online"],
    ["BMI Calculator", "/tools/bmi-calculator.html", "BMI calculator, body mass index calculator"],
    ["Compress PDF", "/tools/pdf-compress.html", "pdf compressor reduce size shrink"],
    ["PDF to Word", "/tools/pdf-to-word.html", "pdf docx editable document"],
    ["Word to PDF", "/tools/word-to-pdf.html", "doc docx pdf"],
    ["Merge PDF", "/tools/pdf-merge.html", "combine pdf"],
    ["Split PDF", "/tools/pdf-split.html", "extract pages"],
    ["PNG to JPG", "/tools/png-to-jpg.html", "image converter png jpg"],
    ["JPG to PNG", "/tools/jpg-to-png.html", "image converter jpg png"],
    ["JPG/PNG to WEBP", "/tools/jpg-png-to-webp.html", "webp image converter"],
    ["WEBP to JPG", "/tools/webp-to-jpg.html", "webp jpg png"],
    ["Image Editor", "/tools/image-editor.html", "crop erase draw rotate filters"],
    ["Resize Image by KB", "/tools/resize-image-by-kb.html", "compress resize target kb"],
    ["Currency Converter", "/tools/currency-converter.html", "usd pkr eur gbp rates"],
    ["Meter to Feet", "/tools/meter-to-feet.html", "length converter"],
    ["Feet to Meter", "/tools/feet-to-meter.html", "length converter"],
    ["KG to LBS", "/tools/kg-to-lbs.html", "weight converter"],
    ["QR Code Generator", "/tools/qr-code-generator.html", "qr create svg png"],
    ["Word Counter", "/tools/word-counter.html", "count words characters"],
    ["JSON Formatter", "/tools/json-formatter-validator.html", "json validate pretty"],
    ["Regex Tester", "/tools/regex-tester.html", "regular expression test"],
    ["Flip a Coin", "/tools/flip-a-coin.html", "heads tails"],
    ["Dice Roller", "/tools/dice-roller.html", "roll dice"],
    ["Spin the Wheel", "/tools/spin-the-wheel.html", "random picker"],
    ["Caption Generator", "/tools/caption-generator.html", "social media captions"]
  ];

  function trackEvent(name, params = {}) {
    window.formatnestAnalytics?.track(name,params);
  }

  // Keep ad placement resilient when a page has no ad-provider bootstrap.
  // The slot remains reserved so ads cannot cause layout shifts or break tools.
  const _nativeAdUsed = true;
  function _buildAdSection() {
    const section = document.createElement("section");
    section.className = "ad-section formatnest-ad-section";
    section.setAttribute("aria-label", "Advertisement");
    section.innerHTML = '<span class="ad-label">Advertisement</span><div class="ad-grid"><div class="ad-slot" aria-hidden="true"></div></div>';
    return section;
  }

  function setupDeferredAnalytics() {
    // Existing property retained: gtag/js?id=
    import('/analytics.mjs').then(({createAnalytics})=>{
      const analytics=createAnalytics();
      analytics.setConsent(true);
    }).catch(()=>{});
  }

  function setupWebVitals() {
    import('/performance-monitor.mjs').then(({monitorVitals})=>monitorVitals(trackEvent)).catch(()=>{});
  }

  function downloadHistory() {
    return storageList("formatnest_download_history");
  }

  function rememberDownload(link) {
    const info = currentToolInfo();
    const item = { name: link.download || link.textContent.trim() || "download", tool: info?.title || "Wattcrunch", url: info?.url || window.location.pathname, date: Date.now() };
    saveStorageList("formatnest_download_history", [item, ...downloadHistory().filter((entry) => !(entry.name === item.name && entry.url === item.url))]);
    document.querySelectorAll("[data-download-history]").forEach(renderDownloadHistory);
  }

  function renderDownloadHistory(panel) {
    const items = downloadHistory().filter((item) => item.url === window.location.pathname).slice(0, 8);
    panel.replaceChildren();
    for(const item of items){const li=document.createElement('li'),name=document.createElement('span'),time=document.createElement('time');name.textContent=String(item.name);const date=new Date(item.date);if(!Number.isNaN(date.getTime())){time.dateTime=date.toISOString();time.textContent=date.toLocaleDateString();}li.append(name,time);panel.append(li);}
    if(!items.length){const li=document.createElement('li');li.textContent='No downloads from this tool yet.';panel.append(li);}
  }

  function setupDownloadHistory() {
    const form = document.querySelector("#exactToolForm");
    if (!form || form.querySelector("[data-download-history]")) return;
    const details = document.createElement("details");
    details.className = "download-history";
    details.innerHTML = "<summary>Download history</summary><ul data-download-history></ul>";
    form.querySelector(".tool-status")?.after(details);
    renderDownloadHistory(details.querySelector("[data-download-history]"));
  }

  function storageList(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      return [];
    }
  }

  function saveStorageList(key, value) {
    localStorage.setItem(key, JSON.stringify(value.slice(0, 12)));
  }

  function normalizePath(pathname) {
    return pathname === "/index.html" ? "/" : pathname;
  }

  function currentToolInfo() {
    const panel = document.querySelector("#exactTool");
    if (panel?.dataset?.tool) {
      return {
        title: panel.dataset.title || document.querySelector("h1")?.textContent?.trim() || "Wattcrunch tool",
        url: normalizePath(window.location.pathname)
      };
    }
    const hubTitle = document.querySelector(".hub-hero h1")?.textContent?.trim();
    if (hubTitle) return { title: hubTitle, url: normalizePath(window.location.pathname) };
    return null;
  }

  function rememberRecentTool(info = currentToolInfo()) {
    if (!info) return;
    const next = [{ ...info, date: Date.now() }, ...storageList("formatnest_recent_tools").filter((item) => item.url !== info.url)];
    saveStorageList("formatnest_recent_tools", next);
    renderShortcutLists();
    trackEvent("tool_viewed", { tool_name: info.title, page_path: info.url });
  }

  function favoriteTools() {
    return storageList("formatnest_favorite_tools");
  }

  function isFavorite(url) {
    return favoriteTools().some((item) => item.url === url);
  }

  function toggleFavorite(info) {
    const favorites = favoriteTools();
    const exists = favorites.some((item) => item.url === info.url);
    const next = exists ? favorites.filter((item) => item.url !== info.url) : [{ ...info, date: Date.now() }, ...favorites];
    saveStorageList("formatnest_favorite_tools", next);
    renderFavoriteButton(info);
    renderShortcutLists();
    trackEvent(exists ? "favorite_removed" : "favorite_added", { tool_name: info.title, page_path: info.url });
  }

  function setupHoverMenus() {
    document.querySelectorAll(".tool-menu").forEach((menu) => {
      const summary = menu.querySelector("summary");
      let closeTimer;

      const openMenu = () => {
        clearTimeout(closeTimer);
        document.querySelectorAll(".tool-menu[open]").forEach((otherMenu) => {
          if (otherMenu !== menu) {
            otherMenu.removeAttribute("open");
          }
        });
        menu.setAttribute("open", "");
      };

      const closeMenu = () => {
        clearTimeout(closeTimer);
        closeTimer = setTimeout(() => menu.removeAttribute("open"), 220);
      };

      summary?.addEventListener("click", (event) => {
        if (finePointer.matches) {
          event.preventDefault();
        }
      });

      menu.addEventListener("mouseenter", () => {
        if (finePointer.matches) {
          openMenu();
        }
      });

      menu.addEventListener("mouseleave", () => {
        if (finePointer.matches) {
          closeMenu();
        }
      });

      menu.addEventListener("focusin", () => {
        if (finePointer.matches) {
          openMenu();
        }
      });
    });
  }

  function setupMobileNavigation() {
    const topbar = document.querySelector(".topbar");
    const nav = topbar?.querySelector(".nav");
    if (!topbar || !nav) return;

    const toggle = topbar.querySelector(".mobile-menu-toggle") || document.createElement("button");
    toggle.className = "mobile-menu-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-label", "Open menu");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = "<span></span><span></span><span></span>";

    const overlay = document.createElement("div");
    overlay.className = "mobile-menu-overlay";
    overlay.hidden = true;

    const panel = document.createElement("aside");
    panel.className = "mobile-menu-panel";
    panel.setAttribute("aria-label", "Mobile navigation");
    panel.innerHTML = `<div class="mobile-menu-head"><strong>Menu</strong><button class="mobile-menu-close" type="button" aria-label="Close menu">&times;</button></div>`;

    const mobileNav = nav.cloneNode(true);
    mobileNav.className = "mobile-nav";
    mobileNav.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
    panel.append(mobileNav);

    const authActions = topbar.querySelector(".auth-actions");
    if (authActions) {
      const mobileAuth = document.createElement("div");
      mobileAuth.className = "mobile-auth-actions";
      const login = document.createElement("button");
      login.className = "auth-button";
      login.type = "button";
      login.textContent = authActions.querySelector("#openAuth")?.textContent?.trim() || "Log in";
      login.addEventListener("click", () => {
        closeMenu();
        document.querySelector("#openAuth")?.click();
      });

      const signup = document.createElement("button");
      signup.className = "auth-button primary-auth";
      signup.type = "button";
      signup.textContent = authActions.querySelector("#openSignup")?.textContent?.trim() || "Create account";
      signup.addEventListener("click", () => {
        closeMenu();
        document.querySelector("#openSignup")?.click();
      });

      mobileAuth.append(login, signup);
      panel.append(mobileAuth);

      const syncAuthLabels = () => {
        login.textContent = authActions.querySelector("#openAuth")?.textContent?.trim() || "Log in";
        signup.textContent = authActions.querySelector("#openSignup")?.textContent?.trim() || "Create account";
      };
      window.addEventListener("storage", syncAuthLabels);
      document.addEventListener("click", () => window.setTimeout(syncAuthLabels, 0));
    }

    overlay.append(panel);
    topbar.append(toggle);
    document.body.append(overlay);

    const focusableSelector = "a, button, summary, input, select, textarea, [tabindex]:not([tabindex='-1'])";
    let lastFocused = null;

    function openMenu() {
      lastFocused = document.activeElement;
      overlay.hidden = false;
      document.documentElement.classList.add("mobile-menu-open");
      toggle.setAttribute("aria-expanded", "true");
      panel.querySelector(focusableSelector)?.focus();
    }

    function closeMenu() {
      document.documentElement.classList.remove("mobile-menu-open");
      toggle.setAttribute("aria-expanded", "false");
      window.setTimeout(() => {
        if (!document.documentElement.classList.contains("mobile-menu-open")) {
          overlay.hidden = true;
          lastFocused?.focus?.();
        }
      }, 180);
    }

    toggle.addEventListener("click", () => {
      if (document.documentElement.classList.contains("mobile-menu-open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });
    panel.querySelector(".mobile-menu-close")?.addEventListener("click", closeMenu);
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closeMenu();
    });
    mobileNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && document.documentElement.classList.contains("mobile-menu-open")) {
        closeMenu();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760 && document.documentElement.classList.contains("mobile-menu-open")) {
        closeMenu();
      }
    });
  }

  function setupMobileBottomNav() {
    if (!document.querySelector(".topbar") || document.querySelector(".mobile-bottom-nav")) return;
    const nav = document.createElement("nav");
    nav.className = "mobile-bottom-nav";
    nav.setAttribute("aria-label", "Quick navigation");
    nav.innerHTML = `<a href="/"><span data-ui-icon="home" aria-hidden="true"></span><span>Home</span></a><a href="/all-tools.html"><span data-ui-icon="grid" aria-hidden="true"></span><span>Tools</span></a><a href="/#homeRecent"><span data-ui-icon="clock" aria-hidden="true"></span><span>Recent</span></a><a href="/local-data.html"><span data-ui-icon="settings" aria-hidden="true"></span><span>Settings</span></a>`;
    document.body.append(nav);
  }

  function setupCommandPalette() {
    const dialog = document.createElement("dialog");
    dialog.className = "command-palette";
    dialog.innerHTML = `<form method="dialog" class="command-card">
      <button class="close-button command-close" type="button" aria-label="Close search">x</button>
      <label><span>Quick search</span><input id="commandSearch" type="search" placeholder="Search PDF, image, currency, fun tools..." autocomplete="off" /></label>
      <div class="command-results" id="commandResults"></div>
    </form>`;
    document.body.append(dialog);
    const input = dialog.querySelector("#commandSearch");
    const results = dialog.querySelector("#commandResults");

    const render = (query = "") => {
      const q = query.trim().toLowerCase();
      const matches = toolIndex
        .filter(([name, url, keywords]) => !q || `${name} ${keywords}`.toLowerCase().includes(q))
        .slice(0, 10);
      results.replaceChildren();
      matches.forEach(([name,url,keywords])=>{const link=document.createElement('a'),title=document.createElement('strong'),hint=document.createElement('span');link.href=url;link.dataset.commandResult='';title.textContent=name;hint.textContent=keywords.split(' ').slice(0,5).join(' · ');link.append(title,hint);results.append(link);});
      if(!matches.length){const empty=document.createElement('p');empty.textContent='No matches. Try a task or file format.';empty.setAttribute('role','status');results.append(empty);}
    };
    let discoveryLoaded=false;
    const open = () => {
      render(input.value);
      dialog.showModal();
      if(!discoveryLoaded){discoveryLoaded=true;fetch('/search-index.json').then(response=>response.ok?response.json():Promise.reject()).then(data=>{for(const item of data.tools){if(!toolIndex.some(([,url])=>url===item.url))toolIndex.push([item.name,item.url,item.task+' '+item.aliases]);}render(input.value);}).catch(()=>{discoveryLoaded=false;});}
      window.setTimeout(() => input.focus(), 20);
      trackEvent("quick_search_opened");
    };
    const close = () => dialog.close();

    document.querySelectorAll("[data-open-command]").forEach((button) => button.addEventListener("click", open));
    dialog.querySelector(".command-close")?.addEventListener("click", close);
    input.addEventListener("input", () => {
      render(input.value);
      trackEvent("quick_search_typed", { query_length: Math.min(input.value.length,200) });
    });
    results.addEventListener("click", (event) => {
      const link = event.target.closest("[data-command-result]");
      if (link) trackEvent("quick_search_selected", { link_url: link.getAttribute("href") });
    });
    input.addEventListener('keydown',event=>{if(event.key==='ArrowDown'){event.preventDefault();results.querySelector('a')?.focus();}});
    results.addEventListener('keydown',event=>{const links=[...results.querySelectorAll('a')],index=links.indexOf(document.activeElement);if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();const next=index+(event.key==='ArrowDown'?1:-1);if(next<0)input.focus();else links[Math.min(next,links.length-1)]?.focus();}});
    window.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        open();
      }
      if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName || "")) {
        event.preventDefault();
        open();
      }
    });
    render();
  }

  function renderFavoriteButton(info = currentToolInfo()) {
    if (!info) return;
    let button = document.querySelector(".favorite-tool-button");
    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "mini-button favorite-tool-button";
      const target = document.querySelector(".exact-tool-hero .hero-copy .eyebrow") || document.querySelector(".exact-tool-card h2") || document.querySelector(".hub-hero .hero-actions");
      if(target?.matches('.eyebrow'))target.append(button);else target?.after(button);
      button.addEventListener("click", () => toggleFavorite(info));
    }
    button.textContent = isFavorite(info.url) ? "Saved to favorites" : "Save tool";
    button.classList.toggle("active", isFavorite(info.url));
  }

  function shortcutMarkup(items, empty) {
    if (!items.length) return `<span>${empty}</span>`;
    return items.slice(0, 6).map((item) => `<a href="${item.url}">${item.title}</a>`).join("");
  }

  function renderShortcutLists() {
    const favorites = favoriteTools();
    const recent = storageList("formatnest_recent_tools");
    document.querySelectorAll("#favoriteToolsHome, [data-shortcut-favorites]").forEach((node) => {
      node.innerHTML = shortcutMarkup(favorites, "No favorites yet.");
    });
    document.querySelectorAll("#recentToolsHome, [data-shortcut-recent]").forEach((node) => {
      node.innerHTML = shortcutMarkup(recent, "No recent tools yet.");
    });
  }

  function setupEngagementPanel() {
    const info = currentToolInfo();
    if (info) {
      rememberRecentTool(info);
      renderFavoriteButton(info);
      const form = document.querySelector("#exactToolForm");
      if (form && !form.querySelector(".tool-shortcuts")) {
        const panel = document.createElement("div");
        panel.className = "tool-shortcuts";
        panel.innerHTML = `<div><strong>Favorite tools</strong><div class="shortcut-list" data-shortcut-favorites></div></div><div><strong>Recent tools</strong><div class="shortcut-list" data-shortcut-recent></div></div>`;
        form.querySelector(".tool-status")?.after(panel);
      }
    }
    renderShortcutLists();
  }

  function setupAnalyticsEvents() {
    let startedAt=0,selectedAt=0,attempt=0;
    const context=()=>({page_path:location.pathname,device_class:innerWidth<768?'mobile':'desktop',attempt});
    document.addEventListener("submit", (event) => {
      const form = event.target;
      if (["exactToolForm","converterForm","advancedToolForm"].includes(form?.id)) {
        startedAt=performance.now();attempt++;
        const info = currentToolInfo();
        trackEvent("tool_started", { tool_name: info?.title || document.querySelector('h1')?.textContent || "Homepage converter", ...context() });
      }
    }, true);
    document.addEventListener("click", (event) => {
      const link = event.target.closest("a, button");
      if (!link) return;
      if (link.matches("[download], #toolDownload, #downloadLink, #downloadZipLink")) {
        if(link.hidden||link.classList.contains('disabled')||!link.getAttribute('href'))return;
        // The shared analytics module records one file_downloaded per download action.
        rememberDownload(link);
      }
      if (link.matches(".tool-card, .popular-grid a, .related-grid a, .hub-tool-grid a, .hub-link-grid a")) {
        trackEvent("internal_tool_click", { link_url: link.getAttribute("href"), link_text: link.textContent.trim().slice(0, 80) });
      }
    });
    document.querySelector("#toolSearch")?.addEventListener("input", (event) => {
      trackEvent("catalog_search", { query_length: Math.min(event.target.value.length,200) });
    });
    window.addEventListener("formatnest:tool-complete", (event) => {
      trackEvent("tool_completed", { tool_name: event.detail?.tool, files: event.detail?.files || 1, output_bytes: event.detail?.bytes || 0, duration_ms:startedAt?Math.round(performance.now()-startedAt):undefined, ...context() });
    });
    window.addEventListener("formatnest:tool-failed", (event) => {
      const message=String(event.detail?.message||'');
      const error_type=/cancel/i.test(message)?'cancelled':/size|large|megapixel|limit|memory/i.test(message)?'limit':/format|valid|unsupported|password/i.test(message)?'input':/network|fetch|server|backend/i.test(message)?'network':'processing';
      trackEvent("tool_failed", { tool_name:event.detail?.tool,error_type,...context() });
    });
    window.addEventListener('formatnest:issue-reported',event=>trackEvent('tool_issue_reported',{issue_type:event.detail?.issue,page_path:location.pathname}));
    try{const returning=Number(localStorage.getItem('formatnest_last_visit'));if(returning&&Date.now()-returning>30*60*1000)trackEvent('return_visit',{days_since_previous:Math.min(365,Math.floor((Date.now()-returning)/86400000)),page_path:location.pathname});localStorage.setItem('formatnest_last_visit',String(Date.now()));}catch{}
    document.addEventListener("change", (event) => {
      if (event.target?.matches("input[type=file]")) { selectedAt=performance.now();const files=[...(event.target.files||[])];trackEvent("upload_selected", { tool_name:currentToolInfo()?.title,files:files.length,file_types:[...new Set(files.map(f=>f.type.startsWith('image/')?'image':f.type==='application/pdf'?'pdf':f.type.startsWith('audio/')?'audio':f.type.startsWith('video/')?'video':'other'))].join(','),size_bucket:files.reduce((s,f)=>s+f.size,0)>10*1024*1024?'over_10mb':'under_10mb',...context() }); }
    }, true);
    window.addEventListener("error", () => trackEvent("client_error", {error_type:'script'}));
    window.addEventListener("unhandledrejection", () => trackEvent("client_error", {error_type:'promise'}));
  }

  function injectFAQSchema() {
    const faqCards = document.querySelectorAll(".faq-card");
    if (!faqCards.length) return;
    const items = Array.from(faqCards).map((card) => ({
      "@type": "Question",
      "name": card.querySelector("h3")?.textContent?.trim() || "",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": card.querySelector("p")?.textContent?.trim() || ""
      }
    })).filter((q) => q.name);
    if (!items.length) return;
    const schema = { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": items };
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }

  function injectHowToSchema() {
    const steps = document.querySelectorAll(".tool-guide-copy p, .tool-detail-panel li");
    const h1 = document.querySelector("h1")?.textContent?.trim();
    if (!steps.length || !h1) return;
    const stepList = Array.from(steps).slice(0, 5).map((el, i) => ({
      "@type": "HowToStep",
      "position": i + 1,
      "text": el.textContent?.trim() || ""
    })).filter((s) => s.text.length > 20);
    if (stepList.length < 2) return;
    const schema = {
      "@context": "https://schema.org",
      "@type": "HowTo",
      "name": `How to use ${h1}`,
      "step": stepList
    };
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  }

  function injectToolTLDR() {
    const h1 = document.querySelector(".exact-tool-card h2, .tool-landing h1");
    const desc = document.querySelector(".hero-copy p:not(.eyebrow)");
    if (!h1 || !desc) return;
    const tldr = document.createElement("div");
    tldr.className = "tool-tldr";
    tldr.innerHTML = `<strong>What this tool does</strong>${desc.textContent?.trim() || ""}`;
    h1.parentNode.insertBefore(tldr, h1.nextSibling);
  }

  function injectPrivacyBadge() {
    if(document.querySelector('.trust-bar'))return;
    const exactTool = document.querySelector("#exactTool");
    if (!exactTool) return;
    const tool = exactTool.dataset.tool || "";
    const processing=exactTool.dataset.processing||'unknown';
    const isServer = processing==='server';
    const badge = document.createElement("div");
    badge.className = `privacy-badge ${isServer ? "server" : "local"}`;
    badge.textContent = isServer?'This tool sends the selected file to a server for processing. Avoid uploading sensitive files unless you are comfortable with the service privacy terms.':processing==='local'?'Your input is processed in this browser. Processing libraries may be downloaded.':processing==='network'?'This tool requests network data. Review its instructions for details.':'Review this tool’s instructions for processing details and limits.';
    const form = document.querySelector("#exactToolForm");
    if (form) form.insertBefore(badge, form.firstChild);
  }

  function setupToolWorkspace() {
    const form = document.querySelector("#exactToolForm");
    const hero = document.querySelector(".exact-tool-hero");
    if (!form || !hero) return;

    const dedicated = form.dataset.dedicatedWorkspace || form.querySelector('.image-workspace,.pdf-page-workspace');

    form.classList.add("tool-workspace");
    const fileInput = form.querySelector("#toolFile");
    if (fileInput) {
      form.classList.add("file-tool-workspace");
      const syncFileState = () => form.classList.toggle("has-files", Boolean(fileInput.files?.length || form.querySelector(".file-queue:not(:empty),.pdf-merge-list:not(:empty),.pdf-page-list:not(:empty)")));
      form.addEventListener("change", (event) => { if (event.target.matches('input[type="file"]')) syncFileState(); });
      form.addEventListener("reset", () => requestAnimationFrame(syncFileState));
      syncFileState();
    }
    const grid = form.querySelector(".tool-converter-grid");
    const actions = form.querySelector(".tool-actions");
    const status = form.querySelector(".tool-status");
    const submit = actions?.querySelector("button[type=submit]");

    if (fileInput && !dedicated) {
      const upload = fileInput.closest(".exact-upload");
      upload?.classList.add("workspace-dropzone");
      upload?.setAttribute("tabindex", "0");
      upload?.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          fileInput.click();
        }
      });
      const hasMeaningfulSettings = Boolean(grid?.querySelector("#toolQuality, #toolWidth, #targetSizePreset, #toolFormat option:nth-child(2)"));
      if (grid && hasMeaningfulSettings && !grid.closest("details")) {
        const details = document.createElement("details");
        details.className = "advanced-settings";
        details.innerHTML = "<summary>Advanced settings</summary>";
        grid.parentNode.insertBefore(details, grid);
        details.appendChild(grid);
        const quality = form.querySelector("#toolQuality");
        const target = form.querySelector("#targetSizePreset");
        if (quality && (target || form.closest('[data-ui-category="image"]'))) {
          const quick = document.createElement("div");
          quick.className = "quick-settings";
          quick.innerHTML = `<span class="quick-settings-label">Quick settings</span><button type="button" data-quick-preset="balanced">Balanced</button><button type="button" data-quick-preset="small">Smaller file</button><button type="button" data-quick-preset="quality">Higher quality</button>`;
          details.before(quick);
          quick.querySelectorAll("[data-quick-preset]").forEach((button) => button.addEventListener("click", () => {
            const values = { balanced: [88, ""], small: [76, "100"], quality: [96, ""] }[button.dataset.quickPreset];
            quality.value = values[0];
            if (target) target.value = values[1];
            quality.dispatchEvent(new Event("input", { bubbles: true }));
            quality.dispatchEvent(new Event("change", { bubbles: true }));
            quick.querySelectorAll("button").forEach((item) => item.classList.toggle("active", item === button));
            status && (status.textContent = `${button.textContent} preset selected.`);
          }));
        }
      }
    }

    if (actions && !actions.querySelector("[data-workspace-reset]")) {
      const reset = document.createElement("button");
      reset.type = "button";
      reset.className = "button secondary workspace-reset";
      reset.dataset.workspaceReset = "true";
      reset.textContent = "Start over";
      reset.addEventListener("click", () => {
        form.reset();
        form.classList.remove("is-complete", "is-processing", "has-error");
        form.querySelectorAll(".image-quality-preview, .exact-batch-panel, .calculation-details, .calculator-result-summary, .scenario-comparison, .pdf-workflow").forEach((node) => { node.cleanup?.(); node.remove(); });
        const output = form.querySelector("#utilityOutput");
        if (output) output.value = "";
        form.querySelectorAll("a[download]").forEach((link) => { link.removeAttribute("href"); link.classList.add("disabled"); });
        if (status) status.textContent = fileInput ? "Ready. Upload a file or drop one here." : "Ready. Enter values and calculate.";
        fileInput?.dispatchEvent(new Event("change", { bubbles: true }));
      });
      actions.append(reset);
    }

    if (actions && !form.querySelector(".result-actions") && !actions.querySelector("[data-workspace-copy]")) {
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "button secondary workspace-copy";
      copy.dataset.workspaceCopy = "true";
      copy.textContent = "Copy result";
      copy.addEventListener("click", async () => {
        const output = form.querySelector("#utilityOutput, #exchangeResult, #toolStatus")?.value || form.querySelector("#utilityOutput, #exchangeResult, #toolStatus")?.textContent || "";
        if (!output.trim()) return;
        try {
          if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');
          await navigator.clipboard.writeText(output.trim());
          trackEvent('output_copied');
          if (status) status.textContent = "Result copied to clipboard.";
        } catch { if(status)status.textContent='Copy failed. Select the result and copy it manually.'; }
      });
      actions.append(copy);
    }

    if (actions && !form.querySelector(".result-actions") && !actions.querySelector("[data-workspace-print]")) {
      const print = document.createElement("button");
      print.type = "button";
      print.className = "button secondary workspace-print";
      print.dataset.workspacePrint = "true";
      print.textContent = "Print result";
      print.addEventListener("click", () => window.print());
      actions.append(print);
    }

    if (!form.querySelector(".workspace-feedback")) {
      const feedback = document.createElement("div");
      feedback.className = "workspace-feedback";
      feedback.innerHTML = `<span>Was this tool useful?</span><button type="button" data-feedback="yes">Yes</button><button type="button" data-feedback="no">Needs work</button>`;
      feedback.querySelectorAll("button").forEach((button) => button.addEventListener("click", () => {
        feedback.classList.add("submitted");
        feedback.innerHTML = "Thanks. Your feedback helps improve this tool.";
        trackEvent("tool_feedback", { helpful: button.dataset.feedback === "yes", tool_name: document.querySelector("h1")?.textContent?.trim() });
      }));
      form.append(feedback);
    }

    form.addEventListener("submit", () => form.classList.add("is-processing"), true);
    window.addEventListener("formatnest:tool-complete", () => {
      form.classList.remove("is-processing", "has-error");
      form.classList.add("is-complete");
    });
    window.addEventListener("formatnest:tool-failed", () => {
      form.classList.remove("is-processing", "is-complete");
      form.classList.add("has-error");
    });
  }

  const fileMimeRoutes = {
    "image/png": "/tools/png-to-jpg.html",
    "image/jpeg": "/tools/jpg-to-png.html",
    "image/webp": "/tools/webp-to-jpg.html",
    "image/gif": "/tools/jpg-png-to-webp.html",
    "image/bmp": "/tools/bmp-to-jpg-png.html",
    "image/svg+xml": "/tools/svg-to-png.html",
    "image/heic": "/tools/heic-to-jpg.html",
    "image/heif": "/tools/heic-to-jpg.html",
    "image/avif": "/tools/avif-to-jpg-png.html",
    "application/pdf": "/tools/pdf-compress.html",
    "text/csv": "/tools/csv-to-json.html",
    "application/json": "/tools/json-formatter-validator.html",
    "text/xml": "/tools/xml-to-json.html",
    "application/xml": "/tools/xml-to-json.html",
    "application/zip": "/tools/files-to-zip.html",
    "audio/mpeg": "/tools/mp3-wav-m4a-flac.html",
    "audio/wav": "/tools/mp3-wav-m4a-flac.html",
    "audio/mp4": "/tools/mp3-wav-m4a-flac.html",
    "video/mp4": "/tools/mp4-to-mp3.html",
    "video/quicktime": "/tools/mov-mkv-avi-to-mp4.html",
    "video/x-matroska": "/tools/mov-mkv-avi-to-mp4.html",
    "video/x-msvideo": "/tools/mov-mkv-avi-to-mp4.html",
    "application/epub+zip": "/tools/epub-mobi-pdf-ebooks.html",
    "text/html": "/tools/html-formatter.html",
    "text/plain": "/tools/find-and-replace.html",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "/tools/excel-to-csv.html",
    "application/vnd.ms-excel": "/tools/excel-to-csv.html",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "/tools/word-to-pdf.html"
  };

  function setupHomepageDragDrop() {
    const zone = document.getElementById("homeDropzone");
    const input = document.getElementById("homeDropInput");
    if (!zone || !input) return;

    const routeFile = (file) => {
      const route = fileMimeRoutes[file.type];
      if (route) {
        sessionStorage.setItem("fn_drop_filename", file.name);
        window.location.href = route;
      } else {
        const status = document.getElementById("discoveryStatus");
        if (status) status.textContent = `No matching tool was found for ${file.name}. Search the tool directory to find an alternative.`;
      }
    };

    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.classList.add("drag-over");
    });
    zone.addEventListener("dragleave", () => zone.classList.remove("drag-over"));
    zone.addEventListener("drop", (e) => {
      e.preventDefault();
      zone.classList.remove("drag-over");
      const file = e.dataTransfer.files[0];
      if (file) routeFile(file);
    });
    input.addEventListener("change", () => {
      const file = input.files[0];
      if (file) routeFile(file);
    });
  }

  function setupHomepageCategories() {
    const buttons = [...document.querySelectorAll("[data-home-category]")];
    const tools = [...document.querySelectorAll("[data-home-tool-category]")];
    if (!buttons.length || !tools.length) return;
    buttons.forEach((button) => button.addEventListener("click", () => {
      const category = button.dataset.homeCategory;
      buttons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      tools.forEach((tool) => { tool.hidden = category !== "all" && tool.dataset.homeToolCategory !== category; });
    }));
  }

  function setupCompactHomepage() {
    if (!document.body.classList.contains("home-compact")) return;
    const main = document.querySelector("main#home");
    const firstPopular = main?.querySelector(":scope > .popular-section");
    if (!main || !firstPopular || main.querySelector(".home-collapsible")) return;

    const groups = [
      { label: "How it works and privacy", hint: "Processing details, security, and AI recommendations", selectors: [".ai-recommendation-section", ".file-lifecycle-section"] },
      { label: "Browse all tools", hint: "Hubs, categories, and the complete searchable catalog", selectors: [".hub-links-section", ".category-section", "#tools"] },
      { label: "Calculators", hint: "Finance, health, school, time, and everyday calculations", selectors: [] },
      { label: "Workflows and converter workspace", hint: "Multi-step jobs, unit conversions, and the full browser converter", selectors: [".workflow-section", ".exchangers-section", ".workspace-section"] },
      { label: "Your workspace and support", hint: "Recent tools, favorites, support, and sustainability options", selectors: [".engagement-section", ".coffee-section", ".tree-section"] }
    ];

    const popularSections = [...main.querySelectorAll(":scope > .popular-section")];
    groups[2].selectors = [popularSections[1]].filter(Boolean);
    let anchor = firstPopular;
    groups.forEach((group) => {
      const details = document.createElement("details");
      details.className = "home-collapsible";
      details.innerHTML = `<summary><span><strong>${group.label}</strong><small>${group.hint}</small></span><b aria-hidden="true">+</b></summary>`;
      const content = document.createElement("div");
      content.className = "home-collapsible-content";
      group.selectors.forEach((selector) => {
        const section = typeof selector === "string" ? main.querySelector(selector) : selector;
        if (section && !section.closest(".home-collapsible")) content.append(section);
      });
      if (!content.children.length) return;
      details.append(content);
      anchor.after(details);
      anchor = details;
    });

    main.querySelectorAll(".home-collapsible > summary").forEach((summary) => {
      summary.addEventListener("click", () => {
        summary.parentElement.querySelector("b").textContent = summary.parentElement.open ? "+" : "−";
      });
    });
  }

  function injectAds() {
    const path = window.location.pathname;
    const isToolPage = !!document.querySelector('.exact-tool-hero');
    const isBlog     = path.includes('/blog/');
    const isHome     = path === '/' || path.endsWith('/') || path.toLowerCase().includes('index.html');
    const isHub      = !isToolPage && !!document.querySelector('.hub-hero');

    // Helper: insert ad after an element, skip if already adjacent to another ad
    function insertAfter(el) {
      if (!el) return;
      if (el.nextElementSibling?.classList?.contains('formatnest-ad-section')) return;
      el.after(_buildAdSection(_nativeAdUsed === false));
    }
    function insertBefore(el) {
      if (!el) return;
      if (el.previousElementSibling?.classList?.contains('formatnest-ad-section')) return;
      el.before(_buildAdSection(_nativeAdUsed === false));
    }

    // ── 1. Tool pages - 5 placements ─────────────────────────────────────────
    if (isToolPage) {
      const toolHero    = document.querySelector('.exact-tool-hero');
      const guideSection = document.querySelector('.tool-guide-section');
      const faqSection  = document.querySelector('.faq-section');
      const allSections = [...document.querySelectorAll('main > .section')];
      const relatedSection = allSections[allSections.length - 1]; // last = related tools

      insertAfter(toolHero);                                   // (1) after tool card
      insertAfter(guideSection);                               // (2) after how-to guide
      insertAfter(faqSection);                                 // (3) after FAQ
      if (relatedSection !== faqSection && relatedSection !== guideSection) {
        insertBefore(relatedSection);                          // (4) before related tools
        insertAfter(relatedSection);                           // (5) after related tools / pre-footer
      }
    }

    // ── 2. Blog pages - 5 placements ─────────────────────────────────────────
    if (isBlog) {
      const blogHero = document.querySelector('.hero');
      insertAfter(blogHero);                                   // (1) after blog hero / before article

      const article = document.querySelector('article');
      if (article) {
        const h2s = article.querySelectorAll('h2');
        if (h2s[0]) h2s[0].after(_buildAdSection(false));     // (2) after H2 #1
        if (h2s[1]) h2s[1].after(_buildAdSection(false));     // (3) after H2 #2
        if (h2s[2]) h2s[2].after(_buildAdSection(false));     // (4) after H2 #3
        if (h2s[3]) h2s[3].after(_buildAdSection(false));     // (4b) after H2 #4 (long posts)
      }

      const articleSection = document.querySelector('article')?.closest('section');
      insertAfter(articleSection);                             // (5) after article / pre-CTA
    }

    // ── 3. Homepage - 9 placements ────────────────────────────────────────────
    if (isHome) {
      const popularSections  = [...document.querySelectorAll('.popular-section')];
      const heroSection      = document.querySelector('main > .hero');
      const metricsSection   = document.querySelector('.metrics');
      const lifecycleSection = document.querySelector('.file-lifecycle-section');
      const hubLinksSection  = document.querySelector('.hub-links-section');
      const categorySection  = document.querySelector('.category-section');
      const toolsSection     = document.querySelector('#tools');
      const workflowSection  = document.querySelector('.workflow-section');
      const exchangersSection= document.querySelector('.exchangers-section');

      insertAfter(heroSection);                                // (1) after hero
      insertAfter(metricsSection);                             // (2) after metrics bar
      insertAfter(popularSections[0]);                         // (3) after popular tools
      insertAfter(lifecycleSection);                           // (4) after file lifecycle
      insertAfter(hubLinksSection);                            // (5) after hub links
      insertAfter(categorySection);                            // (6) after category grid
      insertAfter(toolsSection);                               // (7) after full tool catalog
      insertAfter(popularSections[1]);                         // (8) after calculators section
      insertAfter(workflowSection);                            // (9) after workflow section
      insertAfter(exchangersSection);                          // (10) after converters widget
    }

    // ── 4. Hub pages - 5 placements ───────────────────────────────────────────
    if (isHub) {
      const hubHero      = document.querySelector('.hub-hero');
      const hubSection   = document.querySelector('.hub-section');
      const seoCopySection = document.querySelector('.seo-copy-section');
      const faqSection   = document.querySelector('.faq-section, .faq-grid')?.closest('.section');
      const allHubSections = [...document.querySelectorAll('main > .section')];
      const lastHubSection = allHubSections[allHubSections.length - 1];

      insertAfter(hubHero);                                    // (1) after hub hero
      insertAfter(hubSection);                                 // (2) after tool grid
      insertAfter(seoCopySection);                             // (3) after seo copy
      if (faqSection) insertBefore(faqSection);                // (4) before FAQ
      insertAfter(lastHubSection);                             // (5) after last section / pre-footer
    }
  }

  setupHoverMenus();
  setupMobileNavigation();
  setupMobileBottomNav();
  setupCommandPalette();
  setupEngagementPanel();
  setupDownloadHistory();
  setupDeferredAnalytics();
  setupWebVitals();
  setupAnalyticsEvents();
  setupToolWorkspace();
  // Native browser cursor retained for accessibility and predictable interaction.
  injectFAQSchema();
  injectHowToSchema();
  // The server-rendered introduction already explains the tool.
  injectPrivacyBadge();
  setupHomepageDragDrop();
  setupHomepageCategories();
  setupCompactHomepage();
  // Ad providers already have explicit slots. Do not insert empty extra slots.
  const feedbackForm=document.querySelector('#exactToolForm,#advancedToolForm');if(feedbackForm)import('/tool-feedback.mjs').then(({mountIssueFeedback})=>mountIssueFeedback(feedbackForm)).catch(()=>{});
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }
})();
