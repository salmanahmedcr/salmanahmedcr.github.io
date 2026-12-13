const API_BASE = "https://api.wattcrunch.tech";

// ── Cloud import ────────────────────────────────────────────────────────────
// To activate Dropbox: set DROPBOX_APP_KEY to your app key from
//   https://www.dropbox.com/developers/apps
// To activate Google Drive: set GDRIVE_API_KEY + GDRIVE_CLIENT_ID from
//   https://console.cloud.google.com (enable Drive Picker API + OAuth)
const DROPBOX_APP_KEY = "";
const GDRIVE_API_KEY = "";
const GDRIVE_CLIENT_ID = "";

function injectCloudImportButtons(uploadLabel, fileInput) {
  if (!uploadLabel) return;
  const hasDropbox = !!DROPBOX_APP_KEY;
  const hasGDrive = !!(GDRIVE_API_KEY && GDRIVE_CLIENT_ID);
  if (!hasDropbox && !hasGDrive) return;

  const row = document.createElement("div");
  row.className = "cloud-import-row";
  row.innerHTML = `<span class="cloud-import-label">Or import from:</span>` +
    (hasDropbox ? `<button type="button" class="cloud-import-btn" id="dropboxImportBtn">
      <svg viewBox="0 0 24 24" fill="#0061FF"><path d="M6 2L0 6l6 4 6-4zm12 0l-6 4 6 4 6-4zM0 14l6 4 6-4-6-4zm18-4l-6 4 6 4 6-4zM6 19.5L12 16l6 3.5L12 23z"/></svg>Dropbox</button>` : "") +
    (hasGDrive ? `<button type="button" class="cloud-import-btn" id="driveImportBtn">
      <svg viewBox="0 0 24 24"><path fill="#4285F4" d="M8.5 2L2 13h5l6.5-11z"/><path fill="#EA4335" d="M15.5 2L9 13l2.5 4.5 6.5-11z"/><path fill="#FBBC04" d="M2 13l5 8.5h10L22 13z"/></svg>Google Drive</button>` : "");

  uploadLabel.after(row);

  if (hasDropbox) {
    row.querySelector("#dropboxImportBtn").addEventListener("click", () => openDropboxChooser(fileInput));
  }
  if (hasGDrive) {
    row.querySelector("#driveImportBtn").addEventListener("click", () => openGDrivePicker(fileInput));
  }
}

async function fetchRemoteFileIntoInput(url, fileName, fileInput) {
  try {
    setStatus("Downloading from cloud…");
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch file from cloud.");
    const blob = await res.blob();
    const file = new File([blob], fileName, { type: blob.type });
    const dt = new DataTransfer();
    dt.items.add(file);
    fileInput.files = dt.files;
    fileInput.dispatchEvent(new Event("change", { bubbles: true }));
    setStatus(`Loaded: ${fileName}`);
  } catch (e) {
    setStatus(e.message || "Cloud import failed.");
  }
}

function openDropboxChooser(fileInput) {
  if (!window.Dropbox) {
    const s = document.createElement("script");
    s.src = "https://www.dropbox.com/static/api/2/dropins.js";
    s.id = "dropboxjs";
    s.setAttribute("data-app-key", DROPBOX_APP_KEY);
    s.onload = () => launchDropboxChooser(fileInput);
    document.head.appendChild(s);
  } else {
    launchDropboxChooser(fileInput);
  }
}

function launchDropboxChooser(fileInput) {
  window.Dropbox.choose({
    success(files) {
      const f = files[0];
      fetchRemoteFileIntoInput(f.link.replace("?dl=0", "?dl=1"), f.name, fileInput);
    },
    cancel() {},
    linkType: "direct",
    multiselect: false,
    extensions: [""],
  });
}

function openGDrivePicker(fileInput) {
  if (!window.gapi) {
    const s = document.createElement("script");
    s.src = "https://apis.google.com/js/api.js";
    s.onload = () => gapi.load("picker", () => launchGDrivePicker(fileInput));
    document.head.appendChild(s);
  } else {
    gapi.load("picker", () => launchGDrivePicker(fileInput));
  }
}

function launchGDrivePicker(fileInput) {
  const tokenClient = google.accounts.oauth2.initTokenClient({
    client_id: GDRIVE_CLIENT_ID,
    scope: "https://www.googleapis.com/auth/drive.readonly",
    callback(tokenResponse) {
      if (tokenResponse.error) return setStatus("Google Drive auth failed.");
      const picker = new google.picker.PickerBuilder()
        .addView(google.picker.ViewId.DOCS)
        .setOAuthToken(tokenResponse.access_token)
        .setDeveloperKey(GDRIVE_API_KEY)
        .setCallback((data) => {
          if (data.action !== google.picker.Action.PICKED) return;
          const doc = data.docs[0];
          const dlUrl = `https://www.googleapis.com/drive/v3/files/${doc.id}?alt=media`;
          fetch(dlUrl, { headers: { Authorization: `Bearer ${tokenResponse.access_token}` } })
            .then(r => r.blob())
            .then(blob => {
              const file = new File([blob], doc.name, { type: blob.type || "application/octet-stream" });
              const dt = new DataTransfer();
              dt.items.add(file);
              fileInput.files = dt.files;
              fileInput.dispatchEvent(new Event("change", { bubbles: true }));
              setStatus(`Loaded: ${doc.name}`);
            })
            .catch(() => setStatus("Google Drive download failed."));
        })
        .build();
      picker.setVisible(true);
    }
  });
  if (!window.google?.accounts?.oauth2) {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.onload = () => tokenClient.requestAccessToken();
    document.head.appendChild(s);
  } else {
    tokenClient.requestAccessToken();
  }
}
// ───────────────────────────────────────────────────────────────────────────

const exchangeGroups = {
  currency: { USD: 1, EUR: 0.92, GBP: 0.78, PKR: 278, AED: 3.67, INR: 83.5, CAD: 1.37, AUD: 1.52, SAR: 3.75, JPY: 157, CNY: 7.24, CHF: 0.9, TRY: 32.6, MYR: 4.7, SGD: 1.35, NZD: 1.64, QAR: 3.64, KWD: 0.31 },
  length: { m: 1, cm: 0.01, mm: 0.001, km: 1000, ft: 0.3048, in: 0.0254, yd: 0.9144, mi: 1609.344, nmi: 1852, micrometer: 0.000001, nm: 0.000000001 },
  weight: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237, oz: 0.0283495231, st: 6.35029318, ton: 1000, ust: 907.18474, ct: 0.0002 },
  area: { sqm: 1, sqft: 0.09290304, sqin: 0.00064516, sqyd: 0.83612736, acre: 4046.8564224, hectare: 10000, sqkm: 1000000, sqmi: 2589988.110336, kanal: 505.857 },
  volume: { l: 1, ml: 0.001, cubicm: 1000, cc: 0.001, gal: 3.785411784, ukgal: 4.54609, qt: 0.946352946, pt: 0.473176473, cup: 0.2365882365, floz: 0.0295735296, tbsp: 0.0147867648, tsp: 0.00492892159 },
  speed: { kph: 0.277777778, mph: 0.44704, mps: 1, fps: 0.3048, knot: 0.514444444, mach: 343, minperkm: { toBase: (v) => 1000 / (v * 60), fromBase: (v) => 1000 / (v * 60) } },
  storage: { bit: 0.125, B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776, PB: 1125899906842624, KiB: 1024, MiB: 1048576, GiB: 1073741824 },
  fuel: {
    mpg: { toBase: (v) => 235.214583 / v, fromBase: (v) => 235.214583 / v },
    kml: { toBase: (v) => 100 / v, fromBase: (v) => 100 / v },
    lp100km: { toBase: (v) => v, fromBase: (v) => v }
  },
  power: { W: 1, kW: 1000, hp: 745.699872, btuh: 0.29307107 },
  energy: { J: 1, kJ: 1000, kWh: 3600000, cal: 4.184, kcal: 4184, BTU: 1055.05585 },
  pressure: { Pa: 1, kPa: 1000, bar: 100000, psi: 6894.757293, atm: 101325, torr: 133.322368 },
  crypto: { USD: 1, BTC: 1 / 68000, ETH: 1 / 3500, BNB: 1 / 600, SOL: 1 / 150, XRP: 1 / 0.52, DOGE: 1 / 0.13 }
};

let taxBracketData = null;
let financialAssumptions = null;
Promise.all([
  fetch("../data/tax-brackets.json", { cache: "no-store" }).then((response) => response.ok ? response.json() : null).catch(() => null),
  fetch("../data/financial-assumptions.json", { cache: "no-store" }).then((response) => response.ok ? response.json() : null).catch(() => null)
]).then(([taxData, assumptions]) => {
  taxBracketData = taxData;
  financialAssumptions = assumptions;
}).catch(() => {});

const exchangeRoutes = {
  "currency-converter": ["currency", "USD", "PKR"],
  "meter-to-feet": ["length", "m", "ft"],
  "feet-to-meter": ["length", "ft", "m"],
  "kg-to-lbs": ["weight", "kg", "lb"],
  "area-converter": ["area", "sqm", "sqft"],
  "volume-converter": ["volume", "l", "gal"],
  "speed-converter": ["speed", "kph", "mph"],
  "data-storage-converter": ["storage", "MB", "GB"],
  "fuel-economy-converter": ["fuel", "mpg", "lp100km"],
  "cooking-measurement-converter": ["volume", "l", "ml"],
  "power-converter": ["power", "kW", "hp"],
  "energy-converter": ["energy", "kWh", "J"],
  "pressure-converter": ["pressure", "bar", "psi"],
  "crypto-price-converter": ["crypto", "BTC", "USD"]
};

const fileRoutes = {
  "png-to-jpg": { mode: "image", formats: ["jpg", "jpeg", "png", "webp"], accept: "image/png" },
  "jpg-to-png": { mode: "image", formats: ["png", "jpg", "jpeg", "webp"], accept: "image/jpeg" },
  "webp-to-jpg": { mode: "image", formats: ["jpg", "jpeg", "png", "webp"], accept: "image/webp" },
  "webp-to-jpg-png": { mode: "image", formats: ["jpg", "png", "jpeg", "webp"], accept: "image/webp" },
  "heic-to-jpg": { mode: "image", formats: ["jpg", "jpeg", "png", "webp"], accept: "image/heic,image/heif,.heic,.heif" },
  "avif-to-jpg-png": { mode: "image", formats: ["jpg", "png", "jpeg", "webp"], accept: "image/avif,.avif" },
  "jpg-png-to-webp": { mode: "image", formats: ["webp", "jpg", "jpeg", "png"], accept: "image/jpeg,image/png" },
  "png-to-webp": { mode: "image", formats: ["webp"], accept: "image/png" },
  "bmp-to-jpg-png": { mode: "image", formats: ["jpg", "png", "jpeg", "webp"], accept: "image/bmp" },
  "svg-to-png": { mode: "image", formats: ["png", "jpg", "jpeg", "webp"], accept: "image/svg+xml,.svg" },
  "svg-to-png-jpg-webp": { mode: "image", formats: ["png", "jpg", "jpeg", "webp"], accept: "image/svg+xml,.svg" },
  "image-to-pdf": { mode: "pdf", formats: ["pdf"], accept: "image/png,image/jpeg,image/webp,image/bmp,image/svg+xml,.svg" },
  "images-to-pdf": { mode: "pdf", formats: ["pdf"], accept: "image/png,image/jpeg,image/webp,image/bmp,image/svg+xml,.svg" },
  "image-resize": { mode: "image", formats: ["jpg", "jpeg", "png", "webp"], accept: "image/png,image/jpeg,image/webp,image/bmp" },
  "image-compress": { mode: "image", formats: ["jpg", "jpeg", "webp", "png"], accept: "image/png,image/jpeg,image/webp,image/bmp" },
  "image-editor": { mode: "image", formats: ["png", "jpg", "jpeg", "webp"], accept: "image/png,image/jpeg,image/webp,image/bmp" },
  "image-crop": { mode: "image", formats: ["png", "jpg", "jpeg", "webp"], accept: "image/png,image/jpeg,image/webp,image/bmp" },
  "image-eraser": { mode: "image", formats: ["png"], accept: "image/png,image/jpeg,image/webp,image/bmp" },
  "image-draw-markup": { mode: "image", formats: ["png", "jpg", "jpeg", "webp"], accept: "image/png,image/jpeg,image/webp,image/bmp" },
  "image-rotate-flip": { mode: "image", formats: ["png", "jpg", "jpeg", "webp"], accept: "image/png,image/jpeg,image/webp,image/bmp" },
  "image-brightness-contrast": { mode: "image", formats: ["png", "jpg", "jpeg", "webp"], accept: "image/png,image/jpeg,image/webp,image/bmp" },
  "image-background-remover": { mode: "background", formats: ["png"], accept: "image/png,image/jpeg,image/webp,image/bmp" },
  "image-upscaler": { mode: "upscale", formats: ["png", "jpg", "jpeg", "webp"], accept: "image/png,image/jpeg,image/webp,image/bmp" },
  "jpg-compress": { mode: "image", formats: ["jpg", "jpeg", "webp", "png"], accept: "image/jpeg" },
  "png-compress": { mode: "image", formats: ["png", "webp", "jpg", "jpeg"], accept: "image/png" },
  "webp-compress": { mode: "image", formats: ["webp", "jpg", "jpeg", "png"], accept: "image/webp" },
  "remove-exif-metadata": { mode: "image", formats: ["jpg", "jpeg", "png", "webp"], accept: "image/png,image/jpeg,image/webp" },
  "resize-image-by-kb": { mode: "targetkb", formats: ["jpg", "jpeg", "webp", "png"], accept: "image/png,image/jpeg,image/webp" },
  "passport-photo-maker": { mode: "passport", formats: ["jpg", "jpeg", "png"], accept: "image/png,image/jpeg,image/webp" },
  "signature-resizer": { mode: "signature", formats: ["png", "jpg", "jpeg", "webp"], accept: "image/png,image/jpeg,image/webp" },
  "image-to-base64": { mode: "imagebase64", formats: ["txt"], accept: "image/png,image/jpeg,image/webp,image/bmp,image/svg+xml,.svg" },
  "jpg-to-pdf": { mode: "pdf", formats: ["pdf"], accept: "image/jpeg,.jpg,.jpeg" },
  "png-to-pdf": { mode: "pdf", formats: ["pdf"], accept: "image/png,.png" },
  "webp-to-png": { mode: "image", formats: ["png", "jpg", "jpeg", "webp"], accept: "image/webp" },
  "json-to-csv": { mode: "data", formats: ["csv"], accept: ".json,application/json" },
  "csv-to-json": { mode: "data", formats: ["json"], accept: ".csv,text/csv" },
  "xml-to-json": { mode: "data", formats: ["json"], accept: ".xml,text/xml,application/xml" },
  "json-to-xml": { mode: "data", formats: ["xml"], accept: ".json,application/json" },
  "txt-to-html": { mode: "text", formats: ["html"], accept: ".txt,text/plain" },
  "html-to-txt": { mode: "text", formats: ["txt"], accept: ".html,text/html" },
  "markdown-to-html": { mode: "text", formats: ["html"], accept: ".md,text/markdown,text/plain" },
  "base64-encode-decode": { mode: "text", formats: ["base64", "txt"], accept: ".txt,text/plain" },
  "excel-to-csv": { mode: "data", formats: ["csv"], accept: ".csv,text/csv" },
  "csv-to-excel": { mode: "data", formats: ["xlsx"], accept: ".csv,text/csv" }
};

const backendRoutes = {
  "word-to-pdf": "word-to-pdf",
  "pdf-to-word": "pdf-to-word",
  "pdf-to-excel": "pdf-to-excel",
  "excel-to-pdf": "excel-to-pdf",
  "pdf-to-ppt": "pdf-to-ppt",
  "ppt-to-pdf": "ppt-to-pdf",
  "pdf-compress": "pdf-compress",
  "pdf-merge": "pdf-merge",
  "pdf-split": "pdf-split",
  "pdf-to-jpg-png": "pdf-to-png",
  "pdf-unlock": "pdf-unlock",
  "pdf-protect": "pdf-protect",
  "pdf-rotate": "pdf-rotate",
  "pdf-reorder": "pdf-reorder",
  "pdf-watermark": "pdf-watermark",
  "pdf-page-numbers": "pdf-page-numbers",
  "pdf-ocr": "pdf-ocr",
  "pdf-to-text": "pdf-to-text",
  "pdf-metadata-remover": "pdf-metadata-remover",
  "pdf-extract-images": "pdf-extract-images",
  "pdf-extract-pages": "pdf-split",
  "resume-pdf-compressor": "pdf-compress",
  "word-to-text": "word-to-text",
  "mp4-to-mp3": "mp4-to-mp3",
  "mov-mkv-avi-to-mp4": "video-to-mp4",
  "video-compress": "video-compress",
  "video-to-gif": "video-to-gif",
  "mp3-wav-m4a-flac": "audio-to-mp3",
  "files-to-zip": "files-to-zip",
  "zip-rar-7z-extract": "archive-extract",
  "epub-mobi-pdf-ebooks": "ebook-convert"
};

const backendAccepts = {
  "pdf-to-word": ".pdf,application/pdf",
  "word-to-pdf": ".doc,.docx,.odt,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "pdf-compress": ".pdf,application/pdf",
  "pdf-merge": ".pdf,application/pdf",
  "pdf-split": ".pdf,application/pdf",
  "pdf-to-jpg-png": ".pdf,application/pdf",
  "pdf-unlock": ".pdf,application/pdf",
  "pdf-protect": ".pdf,application/pdf",
  "pdf-rotate": ".pdf,application/pdf",
  "pdf-reorder": ".pdf,application/pdf",
  "pdf-watermark": ".pdf,application/pdf",
  "pdf-page-numbers": ".pdf,application/pdf",
  "pdf-ocr": ".pdf,application/pdf",
  "pdf-to-text": ".pdf,application/pdf",
  "pdf-metadata-remover": ".pdf,application/pdf",
  "pdf-extract-images": ".pdf,application/pdf",
  "pdf-extract-pages": ".pdf,application/pdf",
  "resume-pdf-compressor": ".pdf,application/pdf",
  "word-to-text": ".doc,.docx,.odt,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "mp4-to-mp3": ".mp4,video/mp4",
  "mov-mkv-avi-to-mp4": ".mov,.mkv,.avi,.webm,video/*",
  "video-to-gif": ".mp4,.mov,.mkv,.avi,.webm,video/*",
  "mp3-wav-m4a-flac": ".mp3,.wav,.m4a,.flac,audio/*",
  "files-to-zip": "*",
  "zip-rar-7z-extract": ".zip,.rar,.7z,application/zip",
  "image-ocr": "image/png,image/jpeg,image/webp,image/bmp,image/tiff",
  "pdf-to-excel": ".pdf,application/pdf",
  "excel-to-pdf": ".xls,.xlsx,.ods,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "pdf-to-ppt": ".pdf,application/pdf",
  "ppt-to-pdf": ".ppt,.pptx,.odp,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "video-compress": ".mp4,.mov,.mkv,.avi,.webm,video/*",
  "epub-mobi-pdf-ebooks": ".epub,.mobi,.pdf,application/epub+zip,application/pdf"
};

const backendFormats = {
  "pdf-to-word": ["docx"],
  "word-to-pdf": ["pdf"],
  "pdf-compress": ["pdf"],
  "pdf-merge": ["pdf"],
  "pdf-split": ["zip"],
  "pdf-to-jpg-png": ["zip"],
  "pdf-unlock": ["pdf"],
  "pdf-protect": ["pdf"],
  "pdf-rotate": ["pdf"],
  "pdf-reorder": ["pdf"],
  "pdf-watermark": ["pdf"],
  "pdf-page-numbers": ["pdf"],
  "pdf-ocr": ["txt"],
  "pdf-to-text": ["txt"],
  "pdf-metadata-remover": ["pdf"],
  "pdf-extract-images": ["zip"],
  "pdf-extract-pages": ["zip"],
  "resume-pdf-compressor": ["pdf"],
  "word-to-text": ["txt"],
  "mp4-to-mp3": ["mp3"],
  "mov-mkv-avi-to-mp4": ["mp4"],
  "video-to-gif": ["gif"],
  "mp3-wav-m4a-flac": ["mp3"],
  "files-to-zip": ["zip"],
  "zip-rar-7z-extract": ["zip"],
  "image-ocr": ["txt"],
  "pdf-to-excel": ["xlsx"],
  "excel-to-pdf": ["pdf"],
  "pdf-to-ppt": ["pptx"],
  "ppt-to-pdf": ["pdf"],
  "video-compress": ["mp4"],
  "epub-mobi-pdf-ebooks": ["pdf", "epub", "mobi"]
};

const multiFileRoutes = new Set(["pdf-merge", "files-to-zip"]);
const utilityRoutes = new Set([
  "json-diff",
  "qr-code-generator",
  "qr-code-reader",
  "barcode-generator",
  "word-counter",
  "character-counter",
  "case-converter",
  "remove-duplicate-lines",
  "text-to-slug",
  "lorem-ipsum-generator",
  "find-and-replace",
  "url-encoder-decoder",
  "uuid-generator",
  "password-generator",
  "hash-generator",
  "color-picker",
  "hex-rgb-converter",
  "palette-generator",
  "gradient-generator",
  "contrast-checker",
  "json-formatter-validator",
  "html-minifier",
  "css-minifier",
  "javascript-minifier",
  "jwt-decoder",
  "number-to-words",
  "roman-numeral-converter",
  "binary-hex-decimal-converter",
  "date-difference-calculator",
  "countdown-timer",
  "working-days-calculator",
  "bmi-calculator",
  "bmr-calculator",
  "tdee-calculator",
  "calorie-macro-calculator",
  "body-fat-estimator",
  "ideal-weight-calculator",
  "pregnancy-due-date-calculator",
  "ovulation-calculator",
  "yaml-to-json",
  "json-to-yaml"
  ,"text-to-pdf",
  "base64-to-image",
  "invoice-generator",
  "csv-formatter",
  "csv-splitter",
  "json-to-excel",
  "excel-to-json",
  "html-formatter",
  "css-formatter",
  "javascript-formatter",
  "regex-tester",
  "timestamp-converter",
  "unix-time-converter",
  "ip-address-lookup",
  "dns-lookup",
  "whois-lookup",
  "flip-a-coin",
  "dice-roller",
  "random-number-generator",
  "random-name-picker",
  "spin-the-wheel",
  "yes-or-no-generator",
  "rock-paper-scissors",
  "truth-or-dare-generator",
  "would-you-rather-generator",
  "random-country-generator",
  "country-flag-generator",
  "guess-the-flag",
  "country-capital-quiz",
  "random-city-generator",
  "fancy-text-generator",
  "emoji-translator",
  "meme-text-generator",
  "random-username-generator",
  "random-bio-generator",
  "caption-generator",
  "random-team-generator",
  "random-letter-generator",
  "random-word-generator",
  "random-color-generator",
  "random-date-generator",
  "passphrase-generator",
  "lottery-number-generator",
  "bingo-number-generator",
  "playing-card-picker",
  "shuffle-list",
  "tip-calculator",
  "typing-speed-test",
  "online-stopwatch",
  "what-is-my-ip",
  "scientific-calculator",
  "pomodoro-timer",
  "mortgage-calculator",
  "gpa-calculator",
  "grade-calculator",
  "compound-interest-calculator",
  "sleep-calculator",
  "hours-calculator",
  "percentage-change-calculator",
  "aspect-ratio-calculator",
  "salary-calculator",
  "standard-deviation-calculator",
  "roi-calculator",
  "days-until-calculator",
  "text-repeater",
  "calorie-deficit-calculator",
  "retirement-calculator",
  "discount-calculator",
  "average-calculator",
  "px-to-rem-converter",
  "fraction-calculator",
  "sales-tax-calculator",
  "paycheck-calculator",
  "time-calculator",
  "quadratic-solver",
  "triangle-calculator",
  "ratio-calculator",
  "water-intake-calculator",
  "running-pace-calculator",
  "inflation-calculator",
  "love-calculator",
  "net-worth-calculator",
  "auto-loan-calculator",
  "car-payment-calculator",
  "investment-calculator",
  "calorie-calculator",
  "final-grade-calculator",
  "half-birthday-calculator",
  "twins-name-generator",
  "loan-calculator",
  "amortization-calculator",
  "debt-payoff-calculator",
  "credit-card-payoff-calculator",
  "rent-calculator",
  "house-affordability-calculator",
  "interest-calculator",
  "savings-calculator",
  "tax-refund-calculator",
  "concrete-calculator",
  "roof-pitch-calculator",
  "roofing-calculator",
  "graphing-calculator",
  "integral-calculator",
  "derivative-calculator",
  "algebra-calculator",
  "matrix-calculator",
  "log-calculator",
  "date-calculator",
  "business-days-calculator",
  "pregnancy-week-calculator",
  "baby-age-calculator",
  "snow-day-calculator",
  "paint-calculator",
  "tile-calculator",
  "fha-loan-calculator",
  "mortgage-refinance-calculator",
  "pmi-calculator",
  "apr-calculator",
  "escrow-calculator",
  "tax-bracket-calculator",
  "estimated-tax-calculator",
  "profit-margin-calculator",
  "travel-time-calculator",
  "mulch-calculator",
  "gravel-calculator",
  "square-footage-calculator",
  "drywall-calculator",
  "flooring-calculator",
  "stair-calculator",
  "fence-calculator",
  "simplify-fractions-calculator",
  "gcf-calculator",
  "lcm-calculator",
  "degrees-to-radians-converter",
]);

const funRoutes = new Set([
  "flip-a-coin",
  "dice-roller",
  "random-number-generator",
  "random-name-picker",
  "spin-the-wheel",
  "yes-or-no-generator",
  "rock-paper-scissors",
  "truth-or-dare-generator",
  "would-you-rather-generator",
  "random-country-generator",
  "country-flag-generator",
  "guess-the-flag",
  "country-capital-quiz",
  "random-city-generator",
  "fancy-text-generator",
  "emoji-translator",
  "random-username-generator",
  "random-bio-generator",
  "caption-generator",
  "random-team-generator",
  "random-letter-generator",
  "random-word-generator",
  "random-color-generator",
  "random-date-generator",
  "passphrase-generator",
  "lottery-number-generator",
  "bingo-number-generator",
  "playing-card-picker",
  "shuffle-list",
  "tip-calculator",
  "typing-speed-test",
  "online-stopwatch",
  "what-is-my-ip",
  "scientific-calculator",
  "pomodoro-timer",
  "mortgage-calculator",
  "gpa-calculator",
  "grade-calculator",
  "compound-interest-calculator",
  "sleep-calculator",
  "hours-calculator",
  "percentage-change-calculator",
  "aspect-ratio-calculator",
  "salary-calculator",
  "standard-deviation-calculator",
  "roi-calculator",
  "days-until-calculator",
  "text-repeater",
  "calorie-deficit-calculator",
  "retirement-calculator",
  "discount-calculator",
  "average-calculator",
  "px-to-rem-converter",
  "fraction-calculator",
  "sales-tax-calculator",
  "paycheck-calculator",
  "time-calculator",
  "quadratic-solver",
  "triangle-calculator",
  "ratio-calculator",
  "water-intake-calculator",
  "running-pace-calculator",
  "inflation-calculator",
  "love-calculator",
  "net-worth-calculator",
  "auto-loan-calculator",
  "car-payment-calculator",
  "investment-calculator",
  "calorie-calculator",
  "final-grade-calculator",
  "half-birthday-calculator",
  "twins-name-generator",
  "loan-calculator",
  "amortization-calculator",
  "debt-payoff-calculator",
  "credit-card-payoff-calculator",
  "rent-calculator",
  "house-affordability-calculator",
  "interest-calculator",
  "savings-calculator",
  "tax-refund-calculator",
  "concrete-calculator",
  "roof-pitch-calculator",
  "roofing-calculator",
  "graphing-calculator",
  "integral-calculator",
  "derivative-calculator",
  "algebra-calculator",
  "matrix-calculator",
  "log-calculator",
  "date-calculator",
  "business-days-calculator",
  "pregnancy-week-calculator",
  "baby-age-calculator",
  "snow-day-calculator",
  "paint-calculator",
  "tile-calculator",
  "fha-loan-calculator",
  "mortgage-refinance-calculator",
  "pmi-calculator",
  "apr-calculator",
  "escrow-calculator",
  "tax-bracket-calculator",
  "estimated-tax-calculator",
  "profit-margin-calculator",
  "travel-time-calculator",
  "mulch-calculator",
  "gravel-calculator",
  "square-footage-calculator",
  "drywall-calculator",
  "flooring-calculator",
  "stair-calculator",
  "fence-calculator",
  "simplify-fractions-calculator",
  "gcf-calculator",
  "lcm-calculator",
  "degrees-to-radians-converter",
]);

// Calculator/utility tools - these show their result in the #utilityOutput
// box only. They stay in funRoutes (so the unused Download button is removed)
// but must NOT get the duplicate #funVisual "Result" box.
const calcRoutes = new Set([
  "tip-calculator",
  "typing-speed-test",
  "online-stopwatch",
  "what-is-my-ip",
  "scientific-calculator",
  "pomodoro-timer",
  "mortgage-calculator",
  "gpa-calculator",
  "grade-calculator",
  "compound-interest-calculator",
  "sleep-calculator",
  "hours-calculator",
  "percentage-change-calculator",
  "aspect-ratio-calculator",
  "salary-calculator",
  "standard-deviation-calculator",
  "roi-calculator",
  "days-until-calculator",
  "text-repeater",
  "calorie-deficit-calculator",
  "retirement-calculator",
  "discount-calculator",
  "average-calculator",
  "px-to-rem-converter",
  "fraction-calculator",
  "sales-tax-calculator",
  "paycheck-calculator",
  "time-calculator",
  "quadratic-solver",
  "triangle-calculator",
  "ratio-calculator",
  "water-intake-calculator",
  "running-pace-calculator",
  "inflation-calculator",
  "love-calculator",
  "net-worth-calculator",
  "auto-loan-calculator",
  "car-payment-calculator",
  "investment-calculator",
  "calorie-calculator",
  "final-grade-calculator",
  "half-birthday-calculator",
  "loan-calculator",
  "amortization-calculator",
  "debt-payoff-calculator",
  "credit-card-payoff-calculator",
  "rent-calculator",
  "house-affordability-calculator",
  "interest-calculator",
  "savings-calculator",
  "tax-refund-calculator",
  "concrete-calculator",
  "roof-pitch-calculator",
  "roofing-calculator",
  "graphing-calculator",
  "integral-calculator",
  "derivative-calculator",
  "algebra-calculator",
  "matrix-calculator",
  "log-calculator",
  "date-calculator",
  "business-days-calculator",
  "pregnancy-week-calculator",
  "baby-age-calculator",
  "snow-day-calculator",
  "paint-calculator",
  "tile-calculator",
]);

const $ = (selector) => document.querySelector(selector);
const panel = $("#exactTool");
const slug = panel?.dataset.tool;
const title = panel?.dataset.title || "Wattcrunch tool";
let batchCancelRequested = false;
let activeImageWorkerRequest = null;

function authToken() {
  return localStorage.getItem("formatnest_token");
}

function currentUser() {
  return JSON.parse(localStorage.getItem("convertdesk_user") || "null");
}

function saveUser(user) {
  if (user) localStorage.setItem("convertdesk_user", JSON.stringify(user));
}

function isPaidUser() {
  return ["pro", "team"].includes(currentUser()?.plan);
}

function setStatus(message) {
  const status = $("#toolStatus");
  if (status) status.textContent = message;
}

async function apiRequest(path, options = {}) {
  const headers = {
    ...(options.headers || {})
  };
  const token = authToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.detail || "Request failed");
  return data;
}

async function syncUser() {
  if (!authToken()) return null;
  try {
    const data = await apiRequest("/me");
    saveUser(data.user);
    return data.user;
  } catch {
    localStorage.removeItem("formatnest_token");
    localStorage.removeItem("convertdesk_user");
    return null;
  }
}

async function ensureToolAccess(required = 1) {
  // All public tools are intentionally unlimited. Keep this helper for older
  // routes that still call it, but never block a browser session on an account.
  return true;
}

async function recordToolUsage(count = 1) {
  if (!authToken()) return;
  let data;
  for (let index = 0; index < count; index += 1) {
    data = await apiRequest("/usage/record", { method: "POST" });
  }
  if (data?.user) saveUser(data.user);
}

function setupFileTool(config) {
  const form = $("#exactToolForm");
  if(["image","targetkb"].includes(config.mode) && !["image-editor","image-crop","image-eraser","image-draw-markup","image-rotate-flip","image-brightness-contrast"].includes(slug)) {
    import("./image-workspace.mjs").then(({mountImageWorkspace})=>mountImageWorkspace(form,{formats:[...new Set([...config.formats.map(f=>f==="jpeg"?"jpg":f),"webp","jpg","png","avif"])],defaultFormat:config.formats[0]==="jpeg"?"jpg":config.formats[0],resize:slug==="image-resize",targetMode:config.mode==="targetkb"})).catch(error=>setStatus(error.message));
    return;
  }
  const input = $("#toolFile");
  const format = $("#toolFormat");
  const quality = $("#toolQuality");
  const width = $("#toolWidth");
  const targetPreset = $("#targetSizePreset");
  const jsonEditor = slug === "json-to-csv" ? $("#jsonDataInput") : null;
  let download = $("#toolDownload");
  const uploadLabel = input?.closest(".exact-upload");
  if (!input || !format || !download) {
    return setStatus("This tool page is missing its upload controls. Refresh the page in a moment.");
  }
  input.accept = config.accept;
  input.multiple = config.mode === "image" || config.mode === "pdf";
  format.innerHTML = config.formats.map((item) => `<option value="${item}">${item.toUpperCase()}</option>`).join("");
  if (config.mode === "image") {
    const option=document.createElement("option");option.value="avif";option.textContent="AVIF";format.append(option);
    const mode=document.createElement("label");mode.innerHTML='WebP encoding<select id="webpMode"><option value="lossy">Lossy (smaller files)</option><option value="lossless">Lossless (preserve decoded pixels)</option></select>';form.querySelector(".tool-converter-grid")?.append(mode);
  }
  setupFileEnhancements(config);
  injectCloudImportButtons(uploadLabel, input);
  const recommendation = document.createElement("p");
  recommendation.className = "format-recommendation muted";
  const updateRecommendation = () => {
    const messages = { webp: "Recommendation: WEBP is usually best for websites.", png: "Recommendation: PNG preserves transparency and crisp graphics.", jpg: "Recommendation: JPG is efficient for photographs." };
    recommendation.textContent = messages[format.value] || "Choose the output format that matches your use case.";
  };
  form?.querySelector(".tool-converter-grid")?.after(recommendation);
  updateRecommendation();
  targetPreset?.addEventListener("change", () => { if (targetPreset.value) width.value = targetPreset.value; });
  updateSelectedFile(input, uploadLabel, download);
  jsonEditor?.addEventListener("input", () => {
    if (download.href?.startsWith('blob:')) URL.revokeObjectURL(download.href);
    download.removeAttribute('href');
    download.classList.add('disabled');
    const hasJson = Boolean(jsonEditor.value.trim());
    form.classList.toggle("has-files", hasJson || Boolean(input.files?.length));
    if (hasJson) setStatus("JSON text ready to convert.");
    else setStatus(input.files?.length ? `Selected: ${input.files[0].name}` : "Paste JSON or choose a JSON file.");
  });
  if (jsonEditor) {
    const strong = uploadLabel?.querySelector("strong");
    const small = uploadLabel?.querySelector("small");
    if (strong) strong.textContent = "Upload JSON file";
    if (small) small.textContent = "Or paste JSON above.";
  }
  input.addEventListener("change", () => {
    if (jsonEditor && input.files?.length) jsonEditor.value = "";
    updateSelectedFile(input, uploadLabel, download);
    if (jsonEditor) form.classList.toggle("has-files", Boolean(input.files?.length));
    if (config.mode === "image") renderExactBatchChoices(input, format.value);
  });
  format.addEventListener("change", () => {
    if (config.mode === "image") renderExactBatchChoices(input, format.value);
    updateRecommendation();
  });

  $("#exactToolForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const files = [...(input.files || [])];
    let file = files[0];
    if (jsonEditor?.value.trim()) file = new File([jsonEditor.value], "pasted-data.json", { type: "application/json" });
    if (jsonEditor) {
      if (download.href?.startsWith('blob:')) URL.revokeObjectURL(download.href);
      download.removeAttribute('href');
      download.classList.add('disabled');
    }
    if (!file) return setStatus(jsonEditor ? "Paste JSON or choose a JSON file first." : "Upload a file first.");
    batchCancelRequested = false;
    const cancel = document.createElement("button");
    if (cancel) {
      cancel.type = "button";
      cancel.className = "button secondary";
      cancel.textContent = "Cancel";
      cancel.addEventListener("click", () => {
        batchCancelRequested = true;
        if (activeImageWorkerRequest) activeImageWorkerRequest.cancel();
        setStatus("Cancelling conversion…");
      });
      form.querySelector(".tool-actions")?.append(cancel);
      const progress = document.createElement("progress");
      progress.className = "batch-progress";
      progress.max = files.length;
      progress.value = 0;
      progress.setAttribute("aria-label", "Batch conversion progress");
      cancel.before(progress);
    }
    try {
      setStatus("Converting...");
      let result;
      if (["image", "background", "upscale", "targetkb", "passport", "signature"].includes(config.mode) && files.length > 1) {
        const results = [];
        for (let index = 0; index < files.length; index += 1) {
          if (batchCancelRequested) throw new DOMException("Batch conversion cancelled.","AbortError");
          const target = document.querySelector(`.exact-batch-format[data-index="${index}"]`)?.value || format.value;
          setStatus(`Converting ${index + 1} of ${files.length}...`);
          cancel?.previousElementSibling && (cancel.previousElementSibling.value = index);
          const selectedMode = targetPreset?.value && config.mode === "image" ? "targetkb" : config.mode;
          const selectedWidth = selectedMode === "targetkb" ? Number(targetPreset?.value || width.value) : Number(width.value) || null;
          const converted = await convertVisualFile(files[index], target, Number(quality.value) / 100, selectedWidth, selectedMode);
          converted.name = enhanceOutputName(converted.name, index + 1);
          results.push(converted);
          if (cancel?.previousElementSibling) cancel.previousElementSibling.value = index + 1;
        }
        renderExactBatchResults(results);
        const zip = await createZip(results);
        download.href = URL.createObjectURL(zip);
        download.download = "formatnest-images.zip";
        download.textContent = "Download ZIP";
        download.classList.remove("disabled");
        showRatingWidget();
        addExactToolHistory(title, `${files.length} files`, "formatnest-images.zip");
        window.dispatchEvent(new CustomEvent("formatnest:tool-complete", { detail: { tool: title, files: files.length, output: "zip" } }));
        return setStatus(`Batch ready: ${results.length} files converted.`);
      }
      if (["image", "background", "upscale", "targetkb", "passport", "signature"].includes(config.mode)) {
        const selectedMode = targetPreset?.value && config.mode === "image" ? "targetkb" : config.mode;
        const selectedWidth = selectedMode === "targetkb" ? Number(targetPreset?.value || width.value) : Number(width.value) || null;
        result = await convertVisualFile(file, format.value, Number(quality.value) / 100, selectedWidth, selectedMode);
      }
      if (config.mode === "pdf") result = await convertImageToPdf(file, Number(quality.value) / 100, Number(width.value) || null);
      if (config.mode === "imagebase64") result = await imageToBase64(file);
      if (config.mode === "text") result = await convertText(file, format.value);
      if (config.mode === "data" && slug === "json-to-csv") {
        const { jsonToCsvLocal } = await import("/json-csv-local.mjs");
        result = makeTextBlob(jsonToCsvLocal(await file.text()), file.name, "csv", "text/csv");
      } else if (config.mode === "data") result = await convertData(file, format.value);
      result.name = enhanceOutputName(result.name, 1);
      download.href = URL.createObjectURL(result.blob);
      download.download = result.name;
      download.classList.remove("disabled");
      if (["image", "background", "upscale", "targetkb", "passport", "signature"].includes(config.mode)) renderImageQualityPreview(file, result.blob);
      showRatingWidget();
      addExactToolHistory(title, file.name, result.name);
      window.dispatchEvent(new CustomEvent("formatnest:tool-complete", { detail: { tool: title, files: 1, output: result.name, bytes: result.blob?.size || 0 } }));
      setStatus(`Ready: ${result.name}`);
    } catch (error) {
      window.dispatchEvent(new CustomEvent("formatnest:tool-failed", { detail: { tool: title, message: error.message || "Conversion failed" } }));
      setStatus(error.message || "Conversion failed.");
    } finally {
      cancel?.previousElementSibling?.remove();
      cancel?.remove();
    }
  });
}

function setupBackendTool(toolKey) {
  if(['files-to-zip','pdf-metadata-remover'].includes(slug)){import('/local-file-tools.mjs').then(m=>m.mountLocalFiles($('#exactToolForm'),slug)).catch(e=>setStatus(e.message));return;}
  if(['pdf-compress','resume-pdf-compressor','pdf-to-text','pdf-to-txt'].includes(slug)){import('/pdf-free-tools.mjs').then(({mountFreePdf})=>mountFreePdf($('#exactToolForm'),slug)).catch(error=>setStatus(error.message));return;}
  if(["pdf-split","pdf-extract-pages","pdf-rotate","pdf-reorder"].includes(slug)){import("./pdf-pages.mjs").then(({mountPdfPages})=>mountPdfPages($("#exactToolForm"),slug)).catch(error=>setStatus(error.message));return;}
  if(slug === "pdf-merge") {import("./pdf-local-workflow.mjs").then(({mountLocalMerge})=>mountLocalMerge($("#exactToolForm"))).catch(error=>setStatus(error.message));return;}
  const input = $("#toolFile");
  const format = $("#toolFormat");
  let download = $("#toolDownload");
  const uploadLabel = input?.closest(".exact-upload");
  let activeController = null;
  let resumableJob=null;
  if (!input || !download) {
    return setStatus("This server-powered tool page is missing its upload controls. Refresh the page in a moment.");
  }
  input.accept = backendAccepts[slug] || "";
  input.multiple = multiFileRoutes.has(slug);
  if (format && backendFormats[slug]) {
    format.innerHTML = backendFormats[slug].map((item) => `<option value="${item}">${item.toUpperCase()}</option>`).join("");
  }
  setupFileEnhancements({ mode: "backend", formats: backendFormats[slug] || [], accept: backendAccepts[slug] || "" });
  injectCloudImportButtons(uploadLabel, input);
  updateSelectedFile(input, uploadLabel, download);
  input.addEventListener("change", () => updateSelectedFile(input, uploadLabel, download));
  renderBackendOptions(slug);
  const resume=document.createElement('button');resume.type='button';resume.className='button secondary';resume.textContent='Resume server job';resume.hidden=true;
  const complete=finished=>{download.href=finished.download_url||`${API_BASE}/download/${finished.id||finished.job_id}`;download.download=enhanceOutputName(finished.output_name||'formatnest-output',1);download.classList.remove('disabled');setStatus('Ready to download.');if(download.download.endsWith('.pdf'))appendRemotePdfWorkflow(download.href,download.download);};
  resume.addEventListener('click',async()=>{if(!resumableJob||activeController)return;resume.disabled=true;activeController=new AbortController();try{const {waitForJob}=await import('./backend-client.mjs');complete(await waitForJob(API_BASE,resumableJob,activeController.signal,status=>setStatus(`Server job: ${status}`)));resume.hidden=true;}catch(error){setStatus(error.message);}finally{resume.disabled=false;activeController=null;}});$('#exactToolForm').querySelector('.tool-actions')?.append(resume);
  $("#exactToolForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const selected = [...(input.files || [])];
    if (!selected.length) return setStatus(multiFileRoutes.has(slug) ? "Upload one or more files first." : "Upload a file first.");
    if (slug === "pdf-merge" && selected.length < 2) return setStatus("Upload at least two PDF files to merge.");
    try {
      const submit=$('#exactToolForm').querySelector('button[type=submit]');submit.disabled=true;input.disabled=true;download.removeAttribute('href');download.classList.add('disabled');resumableJob=null;resume.hidden=true;
      activeController?.abort();
      activeController = new AbortController();
      const cancelButton = document.createElement("button");
      cancelButton.type = "button";
      cancelButton.className = "button secondary workspace-cancel";
      cancelButton.textContent = "Cancel";
      cancelButton.addEventListener("click", () => activeController?.abort());
      $("#exactToolForm").querySelector(".tool-actions")?.append(cancelButton);
      setStatus("Uploading to conversion worker...");
      const data = new FormData();
      data.append("tool", toolKey);
      if (format?.value) data.append("output_format", format.value);
      appendBackendOptions(data);
      if (multiFileRoutes.has(slug)) selected.forEach((file) => data.append("files", file));
      else data.append("file", selected[0]);
      const token = authToken();
      const response = await fetch(`${API_BASE}/convert`, {
        method: "POST",
        headers: authHeaders(token),
        body: data,
        signal: activeController.signal
      });
      const job = await response.json();
      if (!response.ok) throw new Error(job.detail || "Backend conversion is not available for this tool yet.");
      const created = job.job || job;
      resumableJob=created.id||created.job_id;
      setStatus(created.status === "complete" || created.status === "done" ? "Finishing download..." : "Processing...");
      const finished = created.status === "complete" || created.status === "done" ? created : await pollJob(created.id || created.job_id, activeController.signal);
      download.href = finished.download_url || `${API_BASE}/download/${finished.id || finished.job_id}`;
      download.download = enhanceOutputName(finished.output_name || "formatnest-output", 1);
      download.classList.remove("disabled");
      showRatingWidget();
      addExactToolHistory(title, selected.map((file) => file.name).join(", "), download.download);
      window.dispatchEvent(new CustomEvent("formatnest:tool-complete", {detail:{tool:title,files:selected.length}}));
      if(download.download.endsWith(".pdf")) appendRemotePdfWorkflow(download.href, download.download);
      setStatus("Ready to download.");
    } catch (error) {
      window.dispatchEvent(new CustomEvent("formatnest:tool-failed", {detail:{tool:title,message:error.message}}));
      resume.hidden=!resumableJob;
      setStatus(error.name === "AbortError" ? "Stopped waiting. The server may still finish; resume this job to check." : (error.message || "Server conversion failed."));
    } finally {
      $("#exactToolForm").querySelector(".workspace-cancel")?.remove();
      activeController = null;
      input.disabled=false;$('#exactToolForm').querySelector('button[type=submit]').disabled=false;
    }
  });
}

function renderBackendOptions(routeSlug) {
  const grid = $("#exactToolForm")?.querySelector(".tool-converter-grid");
  if (!grid) return;
  if(routeSlug === "pdf-ocr") {
    grid.innerHTML='<label>Document language<select id="ocrLanguage"><option value="eng">English</option><option value="spa">Spanish</option><option value="fra">French</option><option value="deu">German</option><option value="urd">Urdu</option></select></label><p class="tool-helper wide-field">Server processing. Up to 50 MB and 50 pages. OCR rebuilds scanned pages; signatures, forms and original metadata are not retained. Review recognized text.</p>';
    return;
  }
  if (routeSlug === "pdf-compress" || routeSlug === "resume-pdf-compressor") {
    grid.innerHTML = `<div class="compress-levels" style="grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:4px 0;">
      <label class="compress-level-btn" style="cursor:pointer;">
        <input type="radio" name="compressLevel" value="72" style="display:none;" />
        <span style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border:2px solid var(--line);border-radius:8px;font-size:13px;font-weight:800;color:var(--ink);transition:border-color .15s,background .15s;">
          <span style="font-size:20px;">🗜️</span>Extreme<small style="font-weight:600;color:var(--muted);font-size:11px;">Smallest file</small>
        </span>
      </label>
      <label class="compress-level-btn" style="cursor:pointer;">
        <input type="radio" name="compressLevel" value="88" checked style="display:none;" />
        <span style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border:2px solid var(--teal);border-radius:8px;font-size:13px;font-weight:800;color:var(--teal);background:rgba(8,127,140,.06);transition:border-color .15s,background .15s;">
          <span style="font-size:20px;">⚖️</span>Recommended<small style="font-weight:600;color:var(--muted);font-size:11px;">Best balance</small>
        </span>
      </label>
      <label class="compress-level-btn" style="cursor:pointer;">
        <input type="radio" name="compressLevel" value="95" style="display:none;" />
        <span style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 8px;border:2px solid var(--line);border-radius:8px;font-size:13px;font-weight:800;color:var(--ink);transition:border-color .15s,background .15s;">
          <span style="font-size:20px;">🔍</span>Light<small style="font-weight:600;color:var(--muted);font-size:11px;">Keeps quality</small>
        </span>
      </label>
    </div>`;
    grid.querySelectorAll(".compress-level-btn input").forEach(radio => {
      radio.addEventListener("change", () => {
        grid.querySelectorAll(".compress-level-btn span").forEach(s => {
          s.style.borderColor = "var(--line)";
          s.style.color = "var(--ink)";
          s.style.background = "transparent";
        });
        const selected = radio.closest("label").querySelector("span");
        selected.style.borderColor = "var(--teal)";
        selected.style.color = "var(--teal)";
        selected.style.background = "rgba(8,127,140,.06)";
      });
    });
    return;
  }
  if (routeSlug === "pdf-protect") {
    grid.innerHTML += `<label>Password<input id="pdfPassword" type="password" minlength="4" placeholder="Enter PDF password" required /></label>`;
  }
  if (routeSlug === "pdf-unlock") {
    grid.innerHTML += `<label>Password<input id="pdfPassword" type="password" placeholder="Required for encrypted PDFs" /></label>`;
  }
  if (routeSlug === "pdf-rotate") {
    grid.innerHTML += `<label>Rotation<select id="pdfRotate"><option value="90">90 degrees</option><option value="180">180 degrees</option><option value="270">270 degrees</option></select></label><label>Pages<input id="pdfPages" placeholder="1-z or 1,3,5" /></label><p class="tool-helper wide-field">Page examples: <button type="button" data-page-value="1-z">All pages</button><button type="button" data-page-value="1">Page 1</button><button type="button" data-page-value="1,3,5">1,3,5</button><button type="button" data-page-value="1-3">1-3</button></p>`;
  }
  if (routeSlug === "pdf-reorder") {
    grid.innerHTML += `<label>Page order<input id="pdfPages" placeholder="Example: 3,1,2 or 1-z" /></label><p class="tool-helper wide-field">Use comma-separated page order. Examples: <button type="button" data-page-value="3,1,2">3,1,2</button><button type="button" data-page-value="2,1">2,1</button><button type="button" data-page-value="1-z">Original order</button></p>`;
  }
  if (routeSlug === "pdf-watermark") {
    grid.innerHTML += `<label>Watermark text<input id="pdfWatermark" placeholder="Wattcrunch" /></label>`;
  }
  if (routeSlug === "pdf-page-numbers") {
    grid.innerHTML += `<label>Start number<input id="pdfStartNumber" type="number" value="1" min="1" /></label>`;
  }
  grid.querySelectorAll("[data-page-value]").forEach((button) => {
    button.addEventListener("click", () => {
      const pages = $("#pdfPages");
      if (pages) pages.value = button.dataset.pageValue;
    });
  });
}

function appendBackendOptions(data) {
  const password = $("#pdfPassword")?.value;
  const pages = $("#pdfPages")?.value;
  const rotate = $("#pdfRotate")?.value;
  const watermark = $("#pdfWatermark")?.value;
  const start = $("#pdfStartNumber")?.value;
  const compressLevel = document.querySelector("input[name='compressLevel']:checked")?.value;
  const language=$("#ocrLanguage")?.value;
  if(language)data.append('language',language);
  if (password) data.append("password", password);
  if (pages) data.append("pages", pages);
  if (rotate) data.append("rotate_degrees", rotate);
  if (watermark) data.append("watermark_text", watermark);
  if (start) data.append("start_number", start);
  if (compressLevel) data.append("quality", compressLevel);
}

function setupFileEnhancements(config) {
  const form = $("#exactToolForm");
  const actions = form?.querySelector(".tool-actions");
  if (!form || !actions || form.querySelector(".tool-upgrade-panel")) return;
  const isTargetKb = config.mode === "targetkb";
  const isImageLike = ["image", "background", "upscale", "targetkb", "passport", "signature", "pdf", "imagebase64"].includes(config.mode);
  const presetButtons = isTargetKb
    ? `<button type="button" data-target-kb="100">100 KB</button><button type="button" data-target-kb="200">200 KB</button><button type="button" data-target-kb="500">500 KB</button>`
    : isImageLike
      ? `<button type="button" data-quality="82" data-width="1600">Web</button><button type="button" data-quality="72" data-width="1200">Email</button><button type="button" data-quality="92" data-width="">High quality</button><button type="button" data-quality="60" data-width="900">Small file</button>`
      : `<button type="button" data-quality="88" data-width="">Default</button>`;
  const panel = document.createElement("details");
  panel.className = "tool-upgrade-panel";
  panel.innerHTML = `<summary>More options</summary>
    <div class="tool-upgrade-grid">
      <div class="tool-preset-row" aria-label="Presets">${presetButtons}</div>
      <label>File name prefix<input id="filePrefix" placeholder="optional-prefix" /></label>
      <label>File name suffix<input id="fileSuffix" placeholder="optional-suffix" /></label>
      <div class="file-insights wide-field" id="fileInsights">Upload files to see type, size, and batch details.</div>
    </div>`;
  actions.before(panel);

  panel.querySelectorAll("[data-quality]").forEach((button) => {
    button.addEventListener("click", () => {
      const quality = $("#toolQuality");
      const width = $("#toolWidth");
      if (quality) quality.value = button.dataset.quality;
      if (width) width.value = button.dataset.width || "";
      setStatus(`${button.textContent.trim()} preset applied.`);
    });
  });
  panel.querySelectorAll("[data-target-kb]").forEach((button) => {
    button.addEventListener("click", () => {
      const width = $("#toolWidth");
      if (width) width.value = button.dataset.targetKb;
      setStatus(`Target size set to ${button.dataset.targetKb} KB.`);
    });
  });
}

function setupUtilityEnhancements(routeSlug) {
  const form = $("#exactToolForm");
  const grid = form?.querySelector(".tool-converter-grid");
  const actions = form?.querySelector(".tool-actions");
  if (!form || !grid || !actions || form.querySelector(".utility-upgrade-panel")) return;
  if (routeSlug === "bmi-calculator") setupBmiUnitToggle();


  if (routeSlug === "aspect-ratio-calculator") {
    const modeSelect = document.getElementById("arMode");
    const w2 = document.getElementById("arTarget2Wrap");
    const w3 = document.getElementById("arTarget3Wrap");
    const sync = () => {
      if (w2) w2.hidden = modeSelect?.value !== "height";
      if (w3) w3.hidden = modeSelect?.value !== "width";
    };
    modeSelect?.addEventListener("change", sync);
    sync();
    return;
  }
  if (routeSlug === "text-repeater") {
    document.getElementById("repeatSepPreset")?.addEventListener("change", (e) => {
      const sep = document.getElementById("repeatSep");
      if (sep) sep.value = e.target.value;
    });
    return;
  }
  // Tier 1 interactive tools
  if (routeSlug === "online-stopwatch") {
    let swStartTime = null, swElapsed = 0, swRaf = null;
    const swDisp = document.getElementById("swDisplay");
    const swLaps = document.getElementById("swLaps");
    const fmtSw = ms => {
      const cs = Math.floor(ms/100)%10, s = Math.floor(ms/1000)%60, m = Math.floor(ms/60000);
      return String(m).padStart(2,"0") + ":" + String(s).padStart(2,"0") + "." + cs;
    };
    const swTick = () => {
      if (!swStartTime) return;
      if (swDisp) swDisp.textContent = fmtSw(swElapsed + Date.now() - swStartTime);
      swRaf = requestAnimationFrame(swTick);
    };
    document.getElementById("swStart")?.addEventListener("click", () => {
      if (swStartTime) return;
      swStartTime = Date.now();
      swRaf = requestAnimationFrame(swTick);
      setStatus("Stopwatch running.");
    });
    document.getElementById("swStop")?.addEventListener("click", () => {
      if (!swStartTime) return;
      swElapsed += Date.now() - swStartTime;
      swStartTime = null;
      cancelAnimationFrame(swRaf);
      const lapText = fmtSw(swElapsed);
      if (swLaps) swLaps.value = (swLaps.value ? swLaps.value + "\n" : "") + lapText;
      setStatus("Stopped at " + lapText);
    });
    document.getElementById("swReset")?.addEventListener("click", () => {
      swStartTime = null; swElapsed = 0;
      cancelAnimationFrame(swRaf);
      if (swDisp) swDisp.textContent = "00:00.0";
      if (swLaps) swLaps.value = "";
      setStatus("Stopwatch reset.");
    });
    return;
  }
  if (routeSlug === "pomodoro-timer") {
    const pomDisp = document.getElementById("pomDisplay");
    const pomLbl = document.getElementById("pomLabel");
    let pomInterval = null, pomSecondsLeft = 25*60, pomIsWork = true;
    const getWork = () => Math.max(1, parseInt(document.getElementById("pomWork")?.value)||25) * 60;
    const getBreak = () => Math.max(1, parseInt(document.getElementById("pomBreak")?.value)||5) * 60;
    const fmtPom = s => String(Math.floor(s/60)).padStart(2,"0") + ":" + String(s%60).padStart(2,"0");
    pomSecondsLeft = getWork();
    const pomTick = () => {
      pomSecondsLeft--;
      if (pomDisp) pomDisp.textContent = fmtPom(pomSecondsLeft);
      if (pomSecondsLeft <= 0) {
        clearInterval(pomInterval); pomInterval = null;
        pomIsWork = !pomIsWork;
        pomSecondsLeft = pomIsWork ? getWork() : getBreak();
        if (pomLbl) pomLbl.textContent = pomIsWork ? "Focus session" : "Break time";
        if (pomDisp) pomDisp.textContent = fmtPom(pomSecondsLeft);
        setStatus(pomIsWork ? "Work session started!" : "Break time!");
      }
    };
    document.getElementById("pomStart")?.addEventListener("click", () => {
      if (pomInterval) return;
      pomInterval = setInterval(pomTick, 1000);
      setStatus(pomIsWork ? "Focus session running..." : "Break running...");
    });
    document.getElementById("pomPause")?.addEventListener("click", () => {
      clearInterval(pomInterval); pomInterval = null;
      setStatus("Paused.");
    });
    document.getElementById("pomReset")?.addEventListener("click", () => {
      clearInterval(pomInterval); pomInterval = null;
      pomIsWork = true;
      pomSecondsLeft = getWork();
      if (pomDisp) pomDisp.textContent = fmtPom(pomSecondsLeft);
      if (pomLbl) pomLbl.textContent = "Focus session";
      setStatus("Timer reset.");
    });
    return;
  }
  if (routeSlug === "typing-speed-test") {
    const SENTENCES = [
      "The quick brown fox jumps over the lazy dog near the river bank every single morning.",
      "Practice typing faster every day to improve your words per minute and overall accuracy.",
      "Wattcrunch is a free online tool platform that runs directly in your browser without uploads.",
      "Consistent effort and focused practice are the keys to mastering any new skill over time.",
      "The best way to measure typing speed is to type a passage accurately under a time limit."
    ];
    let tStartTime = null, tDone = false;
    const prompt = document.getElementById("typingPrompt");
    const tInput = document.getElementById("typingInput");
    const loadTest = () => {
      const sentence = SENTENCES[Math.floor(Math.random()*SENTENCES.length)];
      if (prompt) { prompt.dataset.target = sentence; prompt.textContent = sentence; }
      if (tInput) { tInput.value = ""; tInput.disabled = false; tInput.focus(); }
      tStartTime = null; tDone = false;
      setStatus("Start typing to begin the test.");
    };
    form.addEventListener("submit", (e) => { e.preventDefault(); e.stopImmediatePropagation(); loadTest(); }, true);
    tInput?.addEventListener("input", () => {
      if (tDone) return;
      const typed = tInput.value;
      if (!tStartTime && typed.length === 1) tStartTime = Date.now();
      const target = prompt?.dataset.target || "";
      if (typed === target || typed.length >= target.length) {
        tDone = true;
        const elapsed = (Date.now() - tStartTime) / 60000;
        const words = target.trim().split(/\s+/).length;
        const wpm = Math.round(words / elapsed);
        let correct = 0;
        for (let i = 0; i < target.length; i++) { if (typed[i] === target[i]) correct++; }
        const accuracy = Math.round((correct / target.length) * 100);
        const output = document.getElementById("utilityOutput");
        if (output) output.value = "WPM: " + wpm + "\nAccuracy: " + accuracy + "%\nWords: " + words + "\nTime: " + (elapsed*60).toFixed(1) + "s";
        setStatus("Done! " + wpm + " WPM, " + accuracy + "% accuracy.");
      }
    });
    loadTest();
    return;
  }
  // GPA / Grade dynamic row buttons
  if (routeSlug === "gpa-calculator") {
    document.getElementById("gpaAddRow")?.addEventListener("click", () => {
      const container = document.getElementById("gpaRows");
      if (!container) return;
      const row = document.createElement("div");
      row.className = "gpa-row";
      row.style.cssText = "display:grid;grid-template-columns:1fr 1fr auto;gap:8px;margin-bottom:6px";
      row.innerHTML = '<select class="gpa-grade"><option>A+</option><option selected>A</option><option>A-</option><option>B+</option><option>B</option><option>B-</option><option>C+</option><option>C</option><option>C-</option><option>D</option><option>F</option></select><input class="gpa-credits" type="number" value="3" min="0.5" max="6" step="0.5" placeholder="Credits"/><button type="button" class="mini-button gpa-del">X</button>';
      container.appendChild(row);
    });
    document.getElementById("gpaRows")?.addEventListener("click", (e) => {
      if (e.target.classList.contains("gpa-del")) e.target.closest(".gpa-row")?.remove();
    });
    return;
  }
  if (routeSlug === "grade-calculator") {
    const labelRows=()=>document.querySelectorAll('.grade-row').forEach((row,i)=>{for(const [selector,label]of [['.grade-name','Assignment'],['.grade-score','Score (%)'],['.grade-weight','Weight (%)'],['.grade-del','Remove assignment']])row.querySelector(selector)?.setAttribute('aria-label',`${label} ${i+1}`);});
    labelRows();
    document.getElementById("gradeAddRow")?.addEventListener("click", () => {
      const container = document.getElementById("gradeRows");
      if (!container) return;
      const row = document.createElement("div");
      row.className = "grade-row";
      row.style.cssText = "display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:8px;margin-bottom:6px";
      row.innerHTML = '<input class="grade-name" type="text" placeholder="Assignment"/><input class="grade-score" type="number" value="85" min="0" max="100" step="any" placeholder="Score"/><input class="grade-weight" type="number" value="20" min="0" max="100" step="any" placeholder="Weight %"/><button type="button" class="mini-button grade-del">X</button>';
      container.appendChild(row);
      labelRows();
    });
    document.getElementById("gradeRows")?.addEventListener("click", (e) => {
      if (e.target.classList.contains("grade-del")) e.target.closest(".grade-row")?.remove();
    });
    return;
  }

  const panel = document.createElement("div");
  panel.className = "utility-upgrade-panel";
  panel.innerHTML = `<button class="mini-button" type="button" data-utility-sample>Sample</button>
    <button class="mini-button" type="button" data-utility-copy>Copy output</button>
    <button class="mini-button" type="button" data-utility-clear>Clear</button>
    <label class="utility-auto"><input id="autoRunUtility" type="checkbox" /> Auto-run</label>`;
  const placeholder=form.querySelector('.utility-toolbar-placeholder');if(placeholder)placeholder.replaceWith(panel);else actions.before(panel);

  panel.querySelector("[data-utility-sample]")?.addEventListener("click", () => {
    applyUtilitySample(routeSlug);
    form.requestSubmit();
  });
  panel.querySelector("[data-utility-copy]")?.addEventListener("click", async () => {
    const output = $("#utilityOutput");
    if (!output?.value) return setStatus("There is no output to copy yet.");
    try {
      await navigator.clipboard.writeText(output.value);
      setStatus("Output copied to clipboard.");
    } catch {
      output.select();
      document.execCommand("copy");
      setStatus("Output copied.");
    }
  });
  panel.querySelector("[data-utility-clear]")?.addEventListener("click", () => {
    form.querySelectorAll(".tool-converter-grid textarea, .tool-converter-grid input").forEach((control) => {
      if (control.type === "checkbox" || control.type === "color" || control.type === "file") return;
      control.value = "";
    });
    const output = $("#utilityOutput");
    if (output) output.value = "";
    setStatus("Fields cleared.");
  });

  let autoTimer;
  grid.addEventListener("input", (event) => {
    if (!$("#autoRunUtility")?.checked) return;
    if (event.target.matches("[readonly], input[type='file']")) return;
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => form.requestSubmit(), 280);
  });
}

function setupBmiUnitToggle() {
  const units = $("#bmiUnits");
  if (!units) return;
  const sync = () => {
    const imperial = units.value === "imperial";
    ["weightKg", "heightCm"].forEach((id) => {
      const label = $(`#${id}`)?.closest("label");
      if (label) label.hidden = imperial;
    });
    ["weightLb", "heightFt", "heightIn"].forEach((id) => {
      const label = $(`#${id}`)?.closest("label");
      if (label) label.hidden = !imperial;
    });
  };
  units.addEventListener("change", sync);
  sync();
}

function applyUtilitySample(routeSlug) {
  const input = $("#utilityInput");
  const samples = {
    "word-counter": "Wattcrunch helps convert files, edit images, and calculate everyday values in one fast browser workspace.",
    "character-counter": "Fast tools, clean output, and simple workflows.",
    "case-converter": "formatnest makes everyday file conversion easier",
    "remove-duplicate-lines": "PDF\nImage\nPDF\nCurrency\nImage\nQR Code",
    "text-to-slug": "Best Free Online PDF Converter Tool",
    "find-and-replace": "Convert PDF files and image files with Wattcrunch.",
    "url-encoder-decoder": "https://wattcrunch.tech/tools/png-to-jpg.html?name=PNG to JPG",
    "json-formatter-validator": "{\"name\":\"Wattcrunch\",\"tools\":[\"PDF\",\"Image\",\"Currency\"]}",
    "yaml-to-json": "name: Wattcrunch\ntype: online tools\nfast: true",
    "json-to-yaml": "{\"name\":\"Wattcrunch\",\"fast\":true}",
    "regex-tester": "PDF to Word\nPNG to JPG\nJPG to PNG",
    "jwt-decoder": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzaXRlIjoiRm9ybWF0TmVzdCJ9.signature",
    "hash-generator": "Wattcrunch",
    "caption-generator": "new online tool website",
    "text-to-pdf": "Wattcrunch\n\nThis text can be exported as a simple PDF.",
    "base64-to-image": "",
    "invoice-generator": "Website tools upgrade and SEO improvements",
    "random-name-picker": "Ayesha\nBilal\nHassan\nSara\nOmar\nNoor",
    "spin-the-wheel": "PDF tools\nImage tools\nCurrency converter\nFun tools",
    "shuffle-list": "First\nSecond\nThird\nFourth",
    "random-team-generator": "Ayesha\nBilal\nHassan\nSara\nOmar\nNoor"
  };
  if (input && Object.hasOwn(samples, routeSlug)) input.value = samples[routeSlug];
  if (routeSlug === "find-and-replace") {
    const find = $("#findText");
    const replace = $("#replaceText");
    if (find) find.value = "files";
    if (replace) replace.value = "documents";
  }
  if (routeSlug === "regex-tester") {
    const pattern = $("#regexPattern");
    if (pattern) pattern.value = "\\b(PDF|PNG|JPG)\\b";
  }
  if (routeSlug === "caption-generator") {
    const topic = $("#captionTopic");
    if (topic) topic.value = "new online tool website";
  }
  setStatus("Sample loaded.");
}

function enhanceOutputName(name, index = 1) {
  const prefix = ($("#filePrefix")?.value || "").trim().replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "");
  const suffix = ($("#fileSuffix")?.value || "").trim().replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "");
  if (!prefix && !suffix) return name;
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : "";
  const numbered = index > 1 ? `${base}-${String(index).padStart(2, "0")}` : base;
  return `${prefix ? `${prefix}-` : ""}${numbered}${suffix ? `-${suffix}` : ""}${ext}`;
}

function calculatorControls(routeSlug) {
  return [...document.querySelectorAll("#exactToolForm input, #exactToolForm select, #exactToolForm textarea")]
    .filter((control) => control.id && control.id !== "utilityOutput")
    .map((control) => ({ id: control.id, value: control.type === "checkbox" ? control.checked : control.value }));
}

function applyCalculatorControls(state) {
  (state || []).forEach(({ id, value }) => {
    const control = document.getElementById(id);
    if (!control) return;
    if (control.type === "checkbox") control.checked = Boolean(value);
    else control.value = value;
  });
}

function saveCalculatorPreset(routeSlug) {
  localStorage.setItem(`formatnest_preset_${routeSlug}`, JSON.stringify(calculatorControls(routeSlug)));
}

function restoreCalculatorState(routeSlug, fromPreset = false) {
  let state = null;
  if (fromPreset) {
    try { state = JSON.parse(localStorage.getItem(`formatnest_preset_${routeSlug}`) || "null"); } catch {}
  } else if (window.location.hash.startsWith("#result=")) {
    try { state = JSON.parse(decodeURIComponent(window.location.hash.slice(8))); } catch {}
  }
  if (Array.isArray(state)) applyCalculatorControls(state);
}

function createCalculatorShareLink(routeSlug) {
  const encoded = encodeURIComponent(JSON.stringify(calculatorControls(routeSlug)));
  return `${window.location.origin}${window.location.pathname}#result=${encoded}`;
}

function setupUtilityTool(routeSlug) {
  const form = $("#exactToolForm");
  let grid = form?.querySelector(".tool-converter-grid");
  const upload = form?.querySelector(".exact-upload");
  let download = $("#toolDownload");
  upload?.remove();
  if (!form) return;
  const hiddenSettings=grid?.closest('.advanced-settings');
  if(hiddenSettings){hiddenSettings.before(grid);hiddenSettings.remove();form.querySelector('.quick-settings')?.remove();}
  if (!grid) {
    grid = document.createElement("div");
    grid.className = "tool-converter-grid";
    form.querySelector(".tool-actions")?.before(grid);
  }
  form.classList.add("calculator-card");
  if (download && funRoutes.has(routeSlug) && routeSlug !== "country-flag-generator") {
    download.remove();
    download = null;
  } else if (download) {
    download.textContent = "Download";
    download.classList.add("disabled");
  }
  const submitButton = form.querySelector(".tool-actions button[type='submit']");
  if (submitButton) submitButton.textContent = utilityButtonLabel(routeSlug);
  if (routeSlug === "country-flag-generator") {
    const randomButton = document.createElement("button");
    randomButton.type = "button";
    randomButton.className = "button secondary";
    randomButton.textContent = "Generate random flag";
    randomButton.addEventListener("click", () => {
      const country = randomChoice(countries);
      const select = $("#countrySelect");
      if (select) select.value = country.code;
      form.requestSubmit();
    });
    form.querySelector(".tool-actions")?.append(randomButton);
  }
  grid.innerHTML = utilityMarkup(routeSlug);
  setupCalculatorUpgradeControls(routeSlug, grid);
  setupUtilityEnhancements(routeSlug);
  if (["text-to-slug","find-and-replace","number-to-words","regex-tester","jwt-decoder"].includes(routeSlug)) import("./text-tools.mjs").then(({mountTextOptions})=>mountTextOptions(form,routeSlug)).catch(error=>setStatus(error.message));
  const actions = document.createElement("div");
  let currentResult = null;
  actions.className = "result-actions";
  const isCalculator = extendedCalculatorSlugs.has(routeSlug) || calcRoutes.has(routeSlug);
  if(isCalculator) import("./calculator-enhancements.mjs").then(({mountCalculatorEnhancements})=>mountCalculatorEnhancements(form,routeSlug,title)).catch(error=>setStatus(error.message));
  if (isCalculator) {
    form.addEventListener("input", (event) => {
      if (event.target.id === "utilityOutput" || event.target.closest('.calculator-enhancements')) return;
      const output = $("#utilityOutput");
      if (output) output.value = "";
      form.querySelectorAll(".calculation-details,.calculator-result-summary").forEach(node=>node.remove());
      form.classList.remove("is-complete", "has-error");
      if (download) { download.removeAttribute("href"); download.classList.add("disabled"); }
      setStatus("Inputs changed. Calculate to update the result.");
    });
  }
  actions.innerHTML = `<button type="button" class="button secondary" data-result-copy>Copy result</button><button type="button" class="button secondary" data-result-share>Share result</button><button type="button" class="button secondary" data-result-print>Print / Save PDF</button>${isCalculator ? '<button type="button" class="button secondary" data-result-save>Save preset</button><button type="button" class="button secondary" data-result-load>Load preset</button><button type="button" class="button secondary" data-result-csv>Download CSV</button>' : ""}`;
  form.querySelector(".tool-status")?.after(actions);
  restoreCalculatorState(routeSlug);
  actions.querySelector("[data-result-copy]")?.addEventListener("click", async () => { try { const {copyResult}=await import('./result-actions.mjs');setStatus(await copyResult($("#utilityOutput")?.value || "")); } catch {setStatus('Copy failed. Calculate a result, then select and copy it manually.');} });
  actions.querySelector("[data-result-share]")?.addEventListener("click", async () => {
    const text = $("#utilityOutput")?.value || "";
    const link = isCalculator ? createCalculatorShareLink(routeSlug) : window.location.href;
    try {const {shareResult}=await import('./result-actions.mjs');setStatus(await shareResult({title,text,url:link}));} catch {setStatus('Share failed. Calculate a result and try again.');}
  });
  actions.querySelector("[data-result-print]")?.addEventListener("click", () => window.print());
  actions.querySelector("[data-result-save]")?.addEventListener("click", () => { saveCalculatorPreset(routeSlug); setStatus("Preset saved on this device."); });
  actions.querySelector("[data-result-load]")?.addEventListener("click", () => { restoreCalculatorState(routeSlug, true); setStatus("Preset loaded."); });
  actions.querySelector("[data-result-csv]")?.addEventListener("click", async () => {try{const {exportResult}=await import('./result-actions.mjs');setStatus(exportResult($("#utilityOutput")?.value || "",currentResult?.rows,currentResult?.headers,routeSlug));}catch{setStatus('Export failed. Calculate a result and try again.');} });
  if (["mortgage-calculator", "investment-calculator"].includes(routeSlug)) {
    const snapshots = [];
    form.addEventListener("reset", () => { snapshots.length = 0; });
    const compare = document.createElement("button"); compare.type = "button"; compare.className = "button secondary"; compare.dataset.resultCompare = "true"; compare.textContent = "Compare scenario";
    compare.addEventListener("click", () => {
      const text = $("#utilityOutput")?.value;
      if (!text) return;
      snapshots.push(text); if (snapshots.length > 3) snapshots.shift();
      let panel = form.querySelector(".scenario-comparison");
      if (!panel) { panel = document.createElement("div"); panel.className = "scenario-comparison"; actions.after(panel); }
      import('./calculator-results.mjs').then(({compareScenarios})=>compareScenarios(panel,snapshots));
    }); actions.append(compare);
  }
  if (funRoutes.has(routeSlug) && !calcRoutes.has(routeSlug)) {
    const visual = document.createElement("div");
    visual.id = "funVisual";
    visual.className = `fun-visual fun-visual-idle fun-visual-${routeSlug}`;
    visual.innerHTML = initialFunVisual(routeSlug);
    visual.addEventListener("click", () => form.requestSubmit());
    form.querySelector(".tool-actions")?.before(visual);
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const result = await runUtility(routeSlug);
      currentResult = result;
      const output = $("#utilityOutput");
      if (output) output.value = result.text;
      if(isCalculator)import('./calculator-results.mjs').then(({summaryPanel})=>{if(output?.value===result.text)summaryPanel(form,result.text);});
      renderCalculatorDetails(result);
      renderFunVisual(routeSlug, result);
      if (download && result.download) {
        const blob = new Blob([result.download.content], { type: result.download.type || "text/plain" });
        download.href = URL.createObjectURL(blob);
        download.download = result.download.name;
        download.classList.remove("disabled");
      }
      addExactToolHistory(title, routeSlug.replace(/-/g, " "), result.download?.name || "Result ready");
      window.dispatchEvent(new CustomEvent("formatnest:tool-complete", { detail: { tool: title, files: 1, output: result.download?.name || "result" } }));
      setStatus(result.status || "Done.");
    } catch (error) {
      const output = $("#utilityOutput");
      if (output) output.value = "";
      form.querySelectorAll('.calculator-result-summary,.calculation-details').forEach(node=>node.remove());
      if (download) {
        download.removeAttribute("href");
        download.classList.add("disabled");
      }
      window.dispatchEvent(new CustomEvent("formatnest:tool-failed", { detail: { tool: title, message: error.message || "Tool failed" } }));
      setStatus(error.message || "Tool failed.");
    }
  });
  setStatus("Ready. Enter a value and run the tool.");
}

function utilityButtonLabel(routeSlug) {
  if(routeSlug==='json-formatter-validator')return 'Format JSON';
  if(routeSlug==='country-flag-generator')return 'Show selected flag';
  const extendedLabels = {
    "loan-calculator": "Calculate Loan",
    "amortization-calculator": "Calculate Schedule",
    "debt-payoff-calculator": "Calculate Payoff",
    "credit-card-payoff-calculator": "Calculate Payoff",
    "rent-calculator": "Calculate Rent Budget",
    "house-affordability-calculator": "Calculate Affordability",
    "interest-calculator": "Calculate Interest",
    "savings-calculator": "Calculate Savings",
    "tax-refund-calculator": "Estimate Refund",
    "concrete-calculator": "Calculate Concrete",
    "roof-pitch-calculator": "Calculate Pitch",
    "roofing-calculator": "Calculate Roofing",
    "graphing-calculator": "Evaluate Graph",
    "integral-calculator": "Calculate Integral",
    "derivative-calculator": "Calculate Derivative",
    "algebra-calculator": "Solve Equation",
    "matrix-calculator": "Calculate Matrix",
    "log-calculator": "Calculate Log",
    "date-calculator": "Calculate Date",
    "business-days-calculator": "Calculate Business Days",
    "pregnancy-week-calculator": "Calculate Week",
    "baby-age-calculator": "Calculate Baby Age",
    "snow-day-calculator": "Estimate Snow Day",
    "paint-calculator": "Calculate Paint",
    "tile-calculator": "Calculate Tile",
  };
  if (extendedLabels[routeSlug]) return extendedLabels[routeSlug];
  if (routeSlug === "flip-a-coin") return "Flip Coin";
  if (routeSlug === "dice-roller") return "Roll Dice";
  if (routeSlug === "spin-the-wheel") return "Spin Wheel";
  if (routeSlug === "random-name-picker") return "Pick Name";
  if (routeSlug === "yes-or-no-generator") return "Ask";
  if (routeSlug === "rock-paper-scissors") return "Play";
  if (routeSlug === "truth-or-dare-generator") return "Get Prompt";
  if (routeSlug === "would-you-rather-generator") return "Ask Question";
  if (routeSlug === "caption-generator") return "Create Caption";
  if (routeSlug === "percentage-change-calculator") return "Calculate Change";
  if (routeSlug === "aspect-ratio-calculator") return "Calculate Ratio";
  if (routeSlug === "salary-calculator") return "Calculate Salary";
  if (routeSlug === "standard-deviation-calculator") return "Calculate";
  if (routeSlug === "roi-calculator") return "Calculate ROI";
  if (routeSlug === "days-until-calculator") return "Count Days";
  if (routeSlug === "text-repeater") return "Repeat Text";
  if (routeSlug === "calorie-deficit-calculator") return "Calculate";
  if (routeSlug === "retirement-calculator") return "Project Savings";
  if (routeSlug === "discount-calculator") return "Calculate Discount";
  if (routeSlug === "average-calculator") return "Calculate Average";
  if (routeSlug === "px-to-rem-converter") return "Convert";
  if (routeSlug === "fraction-calculator") return "Calculate";
  if (routeSlug === "sales-tax-calculator") return "Calculate Tax";
  if (routeSlug === "paycheck-calculator") return "Calculate Pay";
  if (routeSlug === "time-calculator") return "Calculate Time";
  if (routeSlug === "quadratic-solver") return "Solve";
  if (routeSlug === "triangle-calculator") return "Calculate Triangle";
  if (routeSlug === "ratio-calculator") return "Calculate Ratio";
  if (routeSlug === "water-intake-calculator") return "Calculate Intake";
  if (routeSlug === "running-pace-calculator") return "Calculate Pace";
  if (routeSlug === "inflation-calculator") return "Calculate Inflation";
  if (routeSlug === "love-calculator") return "Calculate Love";
  if (routeSlug === "net-worth-calculator") return "Calculate Net Worth";
  if (routeSlug === "auto-loan-calculator") return "Calculate Payment";
  if (routeSlug === "car-payment-calculator") return "Calculate Payment";
  if (routeSlug === "investment-calculator") return "Calculate Growth";
  if (routeSlug === "calorie-calculator") return "Calculate Calories";
  if (routeSlug === "final-grade-calculator") return "Calculate Needed Grade";
  if (routeSlug === "half-birthday-calculator") return "Calculate Half Birthday";
  if (routeSlug === "twins-name-generator") return "Generate Names";
  if (routeSlug === "tip-calculator") return "Calculate Tip";
  if (routeSlug === "scientific-calculator") return "Calculate";
  if (routeSlug === "what-is-my-ip") return "Look Up My IP";
  if (routeSlug === "mortgage-calculator") return "Calculate";
  if (routeSlug === "gpa-calculator") return "Calculate GPA";
  if (routeSlug === "grade-calculator") return "Calculate Grade";
  if (routeSlug === "compound-interest-calculator") return "Calculate";
  if (routeSlug === "sleep-calculator") return "Calculate Sleep";
  if (routeSlug === "hours-calculator") return "Calculate Hours";
  if (routeSlug === "online-stopwatch") return "Initialize";
  if (routeSlug === "pomodoro-timer") return "Initialize";
  if (routeSlug === "typing-speed-test") return "New Test";
  if (funRoutes.has(routeSlug)) return "Try It";
  return "Generate";
}

function initialFunVisual(routeSlug) {
  if (routeSlug === "flip-a-coin") return `<span class="fun-kicker">Click coin</span><div class="coin-face">Flip</div><small>Click the coin or use the Flip Coin button.</small>`;
  if (routeSlug === "dice-roller") return `<span class="fun-kicker">Click dice</span><div class="dice-row"><span>?</span><span>?</span></div><strong>Total: ?</strong><small>Click the dice or use the Roll Dice button.</small>`;
  return `<span class="fun-kicker">Ready</span><strong>${escapeHtml(title)}</strong><small>Press ${escapeHtml(utilityButtonLabel(routeSlug))} to see the result.</small>`;
}

function renderFunVisual(routeSlug, result) {
  const panel = $("#funVisual");
  if (!panel) return;
  const visual = result.visual || { type: "text", title: "Result", value: result.text };
  panel.className = `fun-visual fun-visual-${visual.type || "text"}`;
  panel.style.removeProperty("--fun-color");
  if (visual.color) panel.style.setProperty("--fun-color", visual.color);
  const meta = visual.meta ? `<small>${escapeHtml(visual.meta)}</small>` : "";
  const titleText = visual.title ? `<span class="fun-kicker">${escapeHtml(visual.title)}</span>` : "";
  if (visual.type === "coin") {
    panel.innerHTML = `${titleText}<div class="coin-face">${escapeHtml(visual.value)}</div>${meta}`;
    animateFunVisual(panel, "is-flipping");
    return;
  }
  if (visual.type === "dice") {
    panel.innerHTML = `${titleText}<div class="dice-row">${visual.values.map((item) => `<span>${escapeHtml(String(item))}</span>`).join("")}</div><strong>Total: ${escapeHtml(String(visual.total))}</strong>${meta}`;
    animateFunVisual(panel, "is-rolling");
    return;
  }
  if (visual.type === "wheel") {
    panel.innerHTML = `${titleText}<div class="wheel-face"><span>${escapeHtml(visual.value)}</span></div>${meta}`;
    return;
  }
  if (visual.type === "flag") {
    panel.innerHTML = `${titleText}<div class="flag-face">${visual.flag}</div><strong>${escapeHtml(visual.value)}</strong>${meta}`;
    return;
  }
  if (visual.type === "color") {
    panel.innerHTML = `${titleText}<div class="color-face"></div><strong>${escapeHtml(visual.value)}</strong>${meta}`;
    return;
  }
  if (visual.type === "card") {
    panel.innerHTML = `${titleText}<div class="card-face ${visual.red ? "red-card" : ""}"><span>${escapeHtml(visual.rank)}</span><strong>${escapeHtml(visual.suitMark)}</strong><span>${escapeHtml(visual.rank)}</span></div>${meta}`;
    return;
  }
  if (visual.type === "list") {
    panel.innerHTML = `${titleText}<div class="fun-chip-list">${visual.values.map((item) => `<span>${escapeHtml(String(item))}</span>`).join("")}</div>${meta}`;
    return;
  }
  if (visual.type === "caption") {
    panel.innerHTML = `${titleText}<article class="caption-preview"><strong>${escapeHtml(visual.value)}</strong><p>${escapeHtml(visual.meta || "")}</p></article>`;
    return;
  }
  const textVal = String(visual.value || result.text || "");
  if (textVal.includes("\n")) {
    // Multi-line calculator results render as a readable monospace block,
    // not a giant headline.
    panel.innerHTML = `${titleText}<pre class="fun-result-block">${escapeHtml(textVal)}</pre>${meta}`;
  } else {
    panel.innerHTML = `${titleText}<strong>${escapeHtml(textVal)}</strong>${meta}`;
  }
}

function animateFunVisual(panel, className) {
  panel.classList.remove(className);
  void panel.offsetWidth;
  panel.classList.add(className);
  window.setTimeout(() => panel.classList.remove(className), 850);
}

function exactToolHistory() {
  return JSON.parse(localStorage.getItem("formatnest_exact_history") || "[]");
}

function addExactToolHistory(tool, input, output) {
  const next = [{
    tool,
    input,
    output,
    date: new Date().toLocaleString()
  }, ...exactToolHistory()].slice(0, 5);
  localStorage.setItem("formatnest_exact_history", JSON.stringify(next));
  renderExactToolHistory();
}

function renderExactToolHistory() {
  const form = $("#exactToolForm");
  if (!form) return;
  let panel = form.querySelector(".exact-history");
  if (!panel) {
    panel = document.createElement("div");
    panel.className = "exact-history";
    form.querySelector(".tool-status")?.after(panel);
  }
  const items = exactToolHistory();
  panel.innerHTML = items.length
    ? `<strong>Recent results on this device</strong><ul>${items.map((item) => `<li><span>${escapeHtml(item.tool)}</span><small>${escapeHtml(item.output)} · ${escapeHtml(item.date)}</small></li>`).join("")}</ul>`
    : "";
}

const extendedCalculatorSlugs = new Set([
  "loan-calculator",
  "amortization-calculator",
  "debt-payoff-calculator",
  "credit-card-payoff-calculator",
  "rent-calculator",
  "house-affordability-calculator",
  "interest-calculator",
  "savings-calculator",
  "tax-refund-calculator",
  "concrete-calculator",
  "roof-pitch-calculator",
  "roofing-calculator",
  "graphing-calculator",
  "integral-calculator",
  "derivative-calculator",
  "algebra-calculator",
  "matrix-calculator",
  "log-calculator",
  "date-calculator",
  "business-days-calculator",
  "pregnancy-week-calculator",
  "baby-age-calculator",
  "snow-day-calculator",
  "paint-calculator",
  "tile-calculator",
  "fha-loan-calculator",
  "mortgage-refinance-calculator",
  "pmi-calculator",
  "apr-calculator",
  "escrow-calculator",
  "tax-bracket-calculator",
  "estimated-tax-calculator",
  "profit-margin-calculator",
  "travel-time-calculator",
  "mulch-calculator",
  "gravel-calculator",
  "square-footage-calculator",
  "drywall-calculator",
  "flooring-calculator",
  "stair-calculator",
  "fence-calculator",
  "simplify-fractions-calculator",
  "gcf-calculator",
  "lcm-calculator",
  "degrees-to-radians-converter",
]);

function extendedCalculatorMarkup(routeSlug, outputArea) {
  const fields = {
    "loan-calculator": `<label>Loan amount ($)<input id="loanAmount" type="number" value="25000" step="100" min="0" /></label><label>APR (%)<input id="loanRate" type="number" value="8" step="0.01" min="0" /></label><label>Term (years)<input id="loanYears" type="number" value="5" min="1" max="50" /></label>`,
    "amortization-calculator": `<label>Loan amount ($)<input id="amAmount" type="number" value="300000" step="1000" min="0" /></label><label>APR (%)<input id="amRate" type="number" value="6.5" step="0.01" min="0" /></label><label>Term (years)<input id="amYears" type="number" value="30" min="1" max="50" /></label><label>Extra monthly payment ($)<input id="amExtra" type="number" value="0" step="25" min="0" /></label>`,
    "debt-payoff-calculator": `<label>Debt balance ($)<input id="debtBalance" type="number" value="8000" step="100" min="0" /></label><label>APR (%)<input id="debtRate" type="number" value="18.9" step="0.01" min="0" /></label><label>Monthly payment ($)<input id="debtPayment" type="number" value="300" step="25" min="1" /></label>`,
    "credit-card-payoff-calculator": `<label>Card balance ($)<input id="ccBalance" type="number" value="4500" step="100" min="0" /></label><label>APR (%)<input id="ccRate" type="number" value="22.9" step="0.01" min="0" /></label><label>Monthly payment ($)<input id="ccPayment" type="number" value="200" step="25" min="1" /></label>`,
    "rent-calculator": `<label>Monthly gross income ($)<input id="rentIncome" type="number" value="6000" step="100" min="0" /></label><label>Rent rule (%)<input id="rentPct" type="number" value="30" step="1" min="1" max="80" /></label><label>Monthly debts ($)<input id="rentDebts" type="number" value="400" step="50" min="0" /></label><label>Utilities estimate ($)<input id="rentUtilities" type="number" value="200" step="25" min="0" /></label>`,
    "house-affordability-calculator": `<label>Annual income ($)<input id="houseIncome" type="number" value="90000" step="1000" min="0" /></label><label>Monthly debts ($)<input id="houseDebts" type="number" value="500" step="50" min="0" /></label><label>Down payment ($)<input id="houseDown" type="number" value="50000" step="1000" min="0" /></label><label>APR (%)<input id="houseRate" type="number" value="6.75" step="0.01" min="0" /></label><label>Term (years)<input id="houseYears" type="number" value="30" min="1" max="50" /></label>`,
    "interest-calculator": `<label>Principal ($)<input id="intPrincipal" type="number" value="10000" step="100" min="0" /></label><label>Annual rate (%)<input id="intRate" type="number" value="5" step="0.1" /></label><label>Years<input id="intYears" type="number" value="3" min="0" step="0.25" /></label><label>Type<select id="intType"><option value="simple">Simple interest</option><option value="compound" selected>Compound monthly</option></select></label>`,
    "savings-calculator": `<label>Starting savings ($)<input id="savStart" type="number" value="2500" step="100" min="0" /></label><label>Monthly deposit ($)<input id="savMonthly" type="number" value="250" step="25" min="0" /></label><label>Annual yield (%)<input id="savRate" type="number" value="4" step="0.1" /></label><label>Years<input id="savYears" type="number" value="5" min="1" max="80" /></label>`,
    "tax-refund-calculator": `<label>Estimated tax liability ($)<input id="taxLiability" type="number" value="12000" step="100" min="0" /></label><label>Federal withholding ($)<input id="taxWithheld" type="number" value="13500" step="100" min="0" /></label><label>Refundable credits ($)<input id="taxCredits" type="number" value="0" step="50" min="0" /></label><label>Extra payments ($)<input id="taxPayments" type="number" value="0" step="50" min="0" /></label>`,
    "concrete-calculator": `<label>Length (ft)<input id="concLength" type="number" value="20" step="0.1" min="0" /></label><label>Width (ft)<input id="concWidth" type="number" value="10" step="0.1" min="0" /></label><label>Depth (in)<input id="concDepth" type="number" value="4" step="0.25" min="0" /></label><label>Waste (%)<input id="concWaste" type="number" value="10" step="1" min="0" /></label>`,
    "roof-pitch-calculator": `<label>Rise (in)<input id="roofRise" type="number" value="6" step="0.1" min="0" /></label><label>Run (in)<input id="roofRun" type="number" value="12" step="0.1" min="0.1" /></label>`,
    "roofing-calculator": `<label>House length (ft)<input id="roofLength" type="number" value="40" step="0.1" min="0" /></label><label>House width (ft)<input id="roofWidth" type="number" value="30" step="0.1" min="0" /></label><label>Roof pitch (rise per 12)<input id="roofPitch" type="number" value="6" step="0.1" min="0" /></label><label>Waste (%)<input id="roofWaste" type="number" value="10" step="1" min="0" /></label>`,
    "graphing-calculator": `<label>Function f(x)<input id="graphExpr" type="text" value="x^2 - 4*x + 3" /></label><label>X min<input id="graphMin" type="number" value="-5" step="1" /></label><label>X max<input id="graphMax" type="number" value="5" step="1" /></label><label>Step<input id="graphStep" type="number" value="1" step="0.1" min="0.1" /></label>`,
    "integral-calculator": `<label>Function f(x)<input id="integralExpr" type="text" value="x^2" /></label><label>Lower bound<input id="integralA" type="number" value="0" step="any" /></label><label>Upper bound<input id="integralB" type="number" value="10" step="any" /></label>`,
    "derivative-calculator": `<label>Function f(x)<input id="derivativeExpr" type="text" value="x^3" /></label><label>At x =<input id="derivativeX" type="number" value="2" step="any" /></label>`,
    "algebra-calculator": `<label>Equation<input id="algEquation" type="text" value="2x + 5 = 17" placeholder="2x + 5 = 17 or x^2-5x+6=0" /></label>`,
    "matrix-calculator": `<label>a<input id="mA" type="number" value="1" step="any" /></label><label>b<input id="mB" type="number" value="2" step="any" /></label><label>c<input id="mC" type="number" value="3" step="any" /></label><label>d<input id="mD" type="number" value="4" step="any" /></label>`,
    "log-calculator": `<label>Value<input id="logValue" type="number" value="100" step="any" min="0.000001" /></label><label>Base<input id="logBase" type="number" value="10" step="any" min="0.000001" /></label>`,
    "date-calculator": `<label>Start date<input id="dateCalcStart" type="date" /></label><label>Operation<select id="dateCalcOp"><option value="add">Add days</option><option value="subtract">Subtract days</option></select></label><label>Days<input id="dateCalcDays" type="number" value="30" step="1" min="0" /></label>`,
    "business-days-calculator": `<label>Start date<input id="bizStart" type="date" /></label><label>End date<input id="bizEnd" type="date" /></label><label><input id="bizIncludeEnd" type="checkbox" checked /> Include end date</label>`,
    "pregnancy-week-calculator": `<label>Last menstrual period<input id="pregLmp" type="date" /></label><label>Cycle length (days)<input id="pregCycle" type="number" value="28" min="20" max="45" /></label>`,
    "baby-age-calculator": `<label>Baby birthday<input id="babyBirth" type="date" /></label><label>As of date<input id="babyAsOf" type="date" /></label>`,
    "snow-day-calculator": `<label>Snow forecast (in)<input id="snowInches" type="number" value="6" step="0.5" min="0" /></label><label>Temperature (F)<input id="snowTemp" type="number" value="25" step="1" /></label><label>Wind speed (mph)<input id="snowWind" type="number" value="15" step="1" min="0" /></label><label>School type<select id="snowType"><option value="public" selected>Public school</option><option value="college">College</option><option value="work">Work commute</option></select></label>`,
    "paint-calculator": `<label>Room perimeter (ft)<input id="paintPerimeter" type="number" value="50" step="0.1" min="0" /></label><label>Wall height (ft)<input id="paintHeight" type="number" value="8" step="0.1" min="0" /></label><label>Doors<input id="paintDoors" type="number" value="2" step="1" min="0" /></label><label>Windows<input id="paintWindows" type="number" value="3" step="1" min="0" /></label><label>Coats<input id="paintCoats" type="number" value="2" step="1" min="1" /></label>`,
    "tile-calculator": `<label>Area length (ft)<input id="tileLength" type="number" value="12" step="0.1" min="0" /></label><label>Area width (ft)<input id="tileWidth" type="number" value="10" step="0.1" min="0" /></label><label>Tile length (in)<input id="tileLenIn" type="number" value="12" step="0.1" min="0.1" /></label><label>Tile width (in)<input id="tileWidIn" type="number" value="12" step="0.1" min="0.1" /></label><label>Waste (%)<input id="tileWaste" type="number" value="10" step="1" min="0" /></label>`,
    "fha-loan-calculator": `<label>Home price ($)<input id="fhaPrice" type="number" value="350000" min="0" step="1000" /></label><label>Down payment ($)<input id="fhaDown" type="number" value="12250" min="0" step="100" /></label><label>Interest rate (%)<input id="fhaRate" type="number" value="6.5" min="0" step="0.01" /></label><label>Term (years)<input id="fhaYears" type="number" value="30" min="1" max="50" /></label>`,
    "mortgage-refinance-calculator": `<label>Current balance ($)<input id="refiBalance" type="number" value="280000" min="0" step="1000" /></label><label>Current rate (%)<input id="refiCurrentRate" type="number" value="7" min="0" step="0.01" /></label><label>New rate (%)<input id="refiNewRate" type="number" value="6" min="0" step="0.01" /></label><label>Years remaining<input id="refiYears" type="number" value="25" min="1" max="50" /></label><label>Closing costs ($)<input id="refiCosts" type="number" value="6000" min="0" step="100" /></label>`,
    "pmi-calculator": `<label>Home price ($)<input id="pmiPrice" type="number" value="350000" min="0" step="1000" /></label><label>Down payment ($)<input id="pmiDown" type="number" value="35000" min="0" step="100" /></label><label>Annual PMI rate (%)<input id="pmiRate" type="number" value="0.6" min="0" step="0.01" /></label>`,
    "apr-calculator": `<label>Loan amount ($)<input id="aprAmount" type="number" value="25000" min="1" step="100" /></label><label>Interest rate (%)<input id="aprRate" type="number" value="8" min="0" step="0.01" /></label><label>Term (years)<input id="aprYears" type="number" value="5" min="1" max="50" /></label><label>Upfront fees ($)<input id="aprFees" type="number" value="500" min="0" step="25" /></label>`,
    "escrow-calculator": `<label>Monthly principal & interest ($)<input id="escrowPi" type="number" value="1800" min="0" step="25" /></label><label>Annual property tax ($)<input id="escrowTax" type="number" value="4200" min="0" step="100" /></label><label>Annual insurance ($)<input id="escrowInsurance" type="number" value="1800" min="0" step="100" /></label><label>Annual HOA ($)<input id="escrowHoa" type="number" value="0" min="0" step="100" /></label>`,
    "tax-bracket-calculator": `<label>Taxable income ($)<input id="bracketIncome" type="number" value="75000" min="0" step="100" /></label><label>Filing status<select id="bracketStatus"><option value="single">Single</option><option value="joint">Married filing jointly</option></select></label>`,
    "estimated-tax-calculator": `<label>Annual income ($)<input id="estIncome" type="number" value="85000" min="0" step="100" /></label><label>Tax deductions ($)<input id="estDeductions" type="number" value="15000" min="0" step="100" /></label><label>Withholding ($)<input id="estWithheld" type="number" value="12000" min="0" step="100" /></label><label>Tax credits ($)<input id="estCredits" type="number" value="0" min="0" step="50" /></label><label>Filing status<select id="estStatus"><option value="single">Single</option><option value="joint">Married filing jointly</option></select></label>`,
    "profit-margin-calculator": `<label>Revenue ($)<input id="marginRevenue" type="number" value="100000" min="0" step="100" /></label><label>Cost of goods sold ($)<input id="marginCogs" type="number" value="55000" min="0" step="100" /></label><label>Operating expenses ($)<input id="marginOpex" type="number" value="25000" min="0" step="100" /></label>`,
    "travel-time-calculator": `<label>Distance (miles)<input id="travelDistance" type="number" value="240" min="0" step="1" /></label><label>Average speed (mph)<input id="travelSpeed" type="number" value="60" min="1" step="1" /></label><label>Stops (minutes)<input id="travelStops" type="number" value="30" min="0" step="5" /></label><label>Departure time<input id="travelDeparture" type="time" value="08:00" /></label>`,
    "mulch-calculator": `<label>Bed length (ft)<input id="mulchLength" type="number" value="20" min="0" step="0.1" /></label><label>Bed width (ft)<input id="mulchWidth" type="number" value="6" min="0" step="0.1" /></label><label>Depth (inches)<input id="mulchDepth" type="number" value="3" min="0" step="0.5" /></label><label>Bag size (cu ft)<input id="mulchBag" type="number" value="2" min="0.1" step="0.1" /></label>`,
    "gravel-calculator": `<label>Area length (ft)<input id="gravelLength" type="number" value="30" min="0" step="0.1" /></label><label>Area width (ft)<input id="gravelWidth" type="number" value="10" min="0" step="0.1" /></label><label>Depth (inches)<input id="gravelDepth" type="number" value="4" min="0" step="0.5" /></label><label>Gravel density (tons/cu yd)<input id="gravelDensity" type="number" value="1.4" min="0.1" step="0.1" /></label>`,
    "square-footage-calculator": `<label>Length (ft)<input id="sqLength" type="number" value="20" min="0" step="0.1" /></label><label>Width (ft)<input id="sqWidth" type="number" value="12" min="0" step="0.1" /></label>`,
    "drywall-calculator": `<label>Room length (ft)<input id="dryLength" type="number" value="20" min="0" step="0.1" /></label><label>Room width (ft)<input id="dryWidth" type="number" value="12" min="0" step="0.1" /></label><label>Wall height (ft)<input id="dryHeight" type="number" value="8" min="0" step="0.1" /></label><label>Doors and windows (sq ft)<input id="dryOpenings" type="number" value="80" min="0" step="1" /></label><label>Waste (%)<input id="dryWaste" type="number" value="10" min="0" step="1" /></label>`,
    "flooring-calculator": `<label>Room length (ft)<input id="floorLength" type="number" value="20" min="0" step="0.1" /></label><label>Room width (ft)<input id="floorWidth" type="number" value="12" min="0" step="0.1" /></label><label>Waste (%)<input id="floorWaste" type="number" value="10" min="0" step="1" /></label><label>Coverage per box (sq ft)<input id="floorBox" type="number" value="20" min="0.1" step="0.1" /></label>`,
    "stair-calculator": `<label>Total rise (inches)<input id="stairRise" type="number" value="108" min="0" step="0.5" /></label><label>Target riser height (inches)<input id="stairRiser" type="number" value="7.5" min="1" step="0.1" /></label><label>Tread depth (inches)<input id="stairTread" type="number" value="10.5" min="1" step="0.1" /></label>`,
    "fence-calculator": `<label>Fence length (ft)<input id="fenceLength" type="number" value="160" min="0" step="1" /></label><label>Post spacing (ft)<input id="fenceSpacing" type="number" value="8" min="1" step="0.5" /></label><label>Gate openings<input id="fenceGates" type="number" value="1" min="0" step="1" /></label><label>Gate width (ft)<input id="fenceGateWidth" type="number" value="4" min="0" step="0.5" /></label><label>Panel width (ft)<input id="fencePanel" type="number" value="8" min="1" step="0.5" /></label>`,
    "simplify-fractions-calculator": `<label>Numerator<input id="fracNumerator" type="number" value="84" step="1" /></label><label>Denominator<input id="fracDenominator" type="number" value="126" step="1" /></label>`,
    "gcf-calculator": `<label>Numbers<input id="gcfNumbers" type="text" value="84, 126, 210" placeholder="Separate numbers with commas" /></label>`,
    "lcm-calculator": `<label>Numbers<input id="lcmNumbers" type="text" value="12, 18, 30" placeholder="Separate numbers with commas" /></label>`,
    "degrees-to-radians-converter": `<label>Degrees<input id="angleDegrees" type="number" value="180" step="any" /></label><label>Radians<input id="angleRadians" type="number" value="3.14159265359" step="any" /></label>`,
  };
  return fields[routeSlug] ? `${fields[routeSlug]}${outputArea}` : "";
}

function n(id, fallback = 0) {
  const control=document.getElementById(id);if(!control)return fallback;
  const raw=String(control.value).trim(),value=Number(raw);
  if(!raw||!Number.isFinite(value))throw new Error(`Enter a valid number for ${id.replace(/([a-z])([A-Z])/g,'$1 $2')}.`);
  if(control.min!==undefined&&control.min!==''&&value<Number(control.min))throw new Error(`${id} must be at least ${control.min}.`);
  if(control.max!==undefined&&control.max!==''&&value>Number(control.max))throw new Error(`${id} must be at most ${control.max}.`);
  return value;
}

function money(value) {
  return "$" + value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function monthPayment(principal, annualRate, months) {
  const r = annualRate / 100 / 12;
  if (!r) return principal / months;
  return principal * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
}

function tokenizeMathExpression(expr) {
  const raw = String(expr || "0").trim();
  if (!raw) return [{ type: "number", value: 0 }];
  const tokens = [];
  let i = 0;
  while (i < raw.length) {
    const ch = raw[i];
    if (/\s/.test(ch)) {
      i++;
    } else if (/[0-9.]/.test(ch)) {
      const match = raw.slice(i).match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i);
      if (!match) throw new Error("Invalid number in expression.");
      tokens.push({ type: "number", value: Number(match[0]) });
      i += match[0].length;
    } else if (/[a-z]/i.test(ch)) {
      const match = raw.slice(i).match(/^[a-z]+/i);
      tokens.push({ type: "name", value: match[0].toLowerCase() });
      i += match[0].length;
    } else if ("+-*/^(),".includes(ch)) {
      tokens.push({ type: ch, value: ch });
      i++;
    } else {
      throw new Error("Only numbers, x, parentheses, operators, and common math functions are allowed.");
    }
  }
  return tokens;
}

function canEndMathValue(token) {
  return token && (token.type === "number" || token.type === ")" || ["x", "pi", "e"].includes(token.value));
}

function canStartMathValue(token, next) {
  if (!token) return false;
  if (token.type === "number" || token.type === "(") return true;
  if (token.type !== "name") return false;
  return ["x", "pi", "e"].includes(token.value) || next?.type === "(";
}

function insertImplicitMathMultiplication(tokens) {
  const normalized = [];
  for (let i = 0; i < tokens.length; i++) {
    const prev = normalized[normalized.length - 1];
    const token = tokens[i];
    if (canEndMathValue(prev) && canStartMathValue(token, tokens[i + 1])) {
      normalized.push({ type: "*", value: "*" });
    }
    normalized.push(token);
  }
  return normalized;
}

function mathValue(expr, x = 0, options = {}) {
  const tokens = insertImplicitMathMultiplication(tokenizeMathExpression(expr));
  let pos = 0;
  const angle = options.degrees ? Math.PI / 180 : 1;
  const functions = {
    abs: Math.abs,
    ceil: Math.ceil,
    cos: value => Math.cos(value * angle),
    floor: Math.floor,
    ln: Math.log,
    log: Math.log10,
    log10: Math.log10,
    max: Math.max,
    min: Math.min,
    pow: Math.pow,
    round: Math.round,
    sin: value => Math.sin(value * angle),
    sqrt: Math.sqrt,
    tan: value => Math.tan(value * angle),
  };

  function peek(type) {
    return tokens[pos]?.type === type;
  }

  function consume(type) {
    if (peek(type)) return tokens[pos++];
    return null;
  }

  function parseExpression() {
    let value = parseTerm();
    while (peek("+") || peek("-")) {
      const op = tokens[pos++].type;
      const right = parseTerm();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }

  function parseTerm() {
    let value = parsePower();
    while (peek("*") || peek("/")) {
      const op = tokens[pos++].type;
      const right = parsePower();
      value = op === "*" ? value * right : value / right;
    }
    return value;
  }

  function parsePower() {
    let value = parseUnary();
    if (consume("^")) value = Math.pow(value, parsePower());
    return value;
  }

  function parseUnary() {
    if (consume("+")) return parseUnary();
    if (consume("-")) return -parseUnary();
    return parsePrimary();
  }

  function parsePrimary() {
    const token = tokens[pos++];
    if (!token) throw new Error("Incomplete expression.");
    if (token.type === "number") return token.value;
    if (token.type === "(") {
      const value = parseExpression();
      if (!consume(")")) throw new Error("Missing closing parenthesis.");
      return value;
    }
    if (token.type === "name") {
      if (token.value === "x") return x;
      if (token.value === "pi") return Math.PI;
      if (token.value === "e") return Math.E;
      const fn = functions[token.value];
      if (!fn || !consume("(")) throw new Error("Unknown function: " + token.value);
      const args = [];
      if (!peek(")")) {
        do {
          args.push(parseExpression());
        } while (consume(","));
      }
      if (!consume(")")) throw new Error("Missing closing parenthesis.");
      return fn(...args);
    }
    throw new Error("Unexpected token in expression.");
  }

  const result = parseExpression();
  if (pos !== tokens.length) throw new Error("Unexpected input after expression.");
  if (!Number.isFinite(result)) throw new Error("Expression result is not finite.");
  return result;
}

function parseAlgebraCoefficient(raw, fallback) {
  if (raw === "" || raw === "+") return fallback;
  if (raw === "-") return -fallback;
  return parseFloat(raw);
}

function runExtendedCalculator(routeSlug) {
  if (!extendedCalculatorSlugs.has(routeSlug)) return null;
  if (routeSlug === "loan-calculator") {
    const amount = n("loanAmount"), rate = n("loanRate"), months = n("loanYears", 5) * 12;
    const payment = monthPayment(amount, rate, months);
    return { text: `Monthly payment: ${money(payment)}\nTotal paid: ${money(payment * months)}\nTotal interest: ${money(payment * months - amount)}\nPayments: ${months}`, status: "Loan calculated." };
  }
  if (routeSlug === "amortization-calculator") {
    let balance = n("amAmount"), interest = 0, months = 0;
    const scheduled = monthPayment(balance, n("amRate"), n("amYears", 30) * 12);
    const extra = n("amExtra");
    const monthlyRate = n("amRate") / 100 / 12;
    while (balance > 0.01 && months < 1200) {
      const interestPart = balance * monthlyRate;
      const principalPart = Math.min(balance, scheduled + extra - interestPart);
      if (principalPart <= 0) throw new Error("Payment is too low to reduce principal.");
      balance -= principalPart;
      interest += interestPart;
      months++;
    }
    return { text: `Scheduled payment: ${money(scheduled)}\nWith extra payment: ${money(scheduled + extra)}\nPayoff time: ${months} months (${(months / 12).toFixed(1)} years)\nTotal interest: ${money(interest)}`, status: "Amortization calculated." };
  }
  if (routeSlug === "debt-payoff-calculator" || routeSlug === "credit-card-payoff-calculator") {
    const prefix = routeSlug === "credit-card-payoff-calculator" ? "cc" : "debt";
    let balance = n(prefix + (prefix === "cc" ? "Balance" : "Balance"));
    const payment = n(prefix + (prefix === "cc" ? "Payment" : "Payment"));
    const rate = n(prefix + (prefix === "cc" ? "Rate" : "Rate")) / 100 / 12;
    let interest = 0, months = 0;
    while (balance > 0.01 && months < 1200) {
      const charge = balance * rate;
      if (payment <= charge) throw new Error("Monthly payment is too low to pay down this debt.");
      balance += charge - payment;
      interest += charge;
      months++;
    }
    return { text: `Payoff time: ${months} months (${(months / 12).toFixed(1)} years)\nTotal interest: ${money(interest)}\nTotal paid: ${money(interest + n(prefix + "Balance"))}`, status: "Debt payoff calculated." };
  }
  if (routeSlug === "rent-calculator") {
    const income = n("rentIncome"), pct = n("rentPct", 30) / 100;
    const maxRent = Math.max(0, income * pct - n("rentDebts") - n("rentUtilities"));
    return { text: `Suggested max rent: ${money(maxRent)} / month\nRule before debts/utilities: ${money(income * pct)}\nAfter debts and utilities: ${money(maxRent)}`, status: "Rent budget calculated." };
  }
  if (routeSlug === "house-affordability-calculator") {
    const monthlyIncome = n("houseIncome") / 12;
    const maxHousing = monthlyIncome * 0.28;
    const maxDebtTotal = monthlyIncome * 0.36;
    const paymentBudget = Math.max(0, Math.min(maxHousing, maxDebtTotal - n("houseDebts")));
    const months = n("houseYears", 30) * 12;
    const r = n("houseRate") / 100 / 12;
    const principal = r ? paymentBudget * (Math.pow(1 + r, months) - 1) / (r * Math.pow(1 + r, months)) : paymentBudget * months;
    return { text: `Estimated home price: ${money(principal + n("houseDown"))}\nEstimated loan amount: ${money(principal)}\nMonthly P&I budget: ${money(paymentBudget)}\nUses 28/36 debt-to-income guideline.`, status: "Affordability calculated." };
  }
  if (routeSlug === "interest-calculator") {
    const p = n("intPrincipal"), rate = n("intRate") / 100, years = n("intYears");
    const total = document.getElementById("intType")?.value === "simple" ? p * (1 + rate * years) : p * Math.pow(1 + rate / 12, years * 12);
    return { text: `Ending balance: ${money(total)}\nInterest earned: ${money(total - p)}\nPrincipal: ${money(p)}`, status: "Interest calculated." };
  }
  if (routeSlug === "savings-calculator") {
    const start = n("savStart"), monthly = n("savMonthly"), r = n("savRate") / 100 / 12, months = n("savYears", 5) * 12;
    const total = start * Math.pow(1 + r, months) + (r ? monthly * (Math.pow(1 + r, months) - 1) / r : monthly * months);
    return { text: `Future savings: ${money(total)}\nDeposits: ${money(start + monthly * months)}\nInterest earned: ${money(total - start - monthly * months)}`, status: "Savings calculated." };
  }
  if (routeSlug === "tax-refund-calculator") {
    const paid = n("taxWithheld") + n("taxCredits") + n("taxPayments");
    const net = paid - n("taxLiability");
    return { text: `${net >= 0 ? "Estimated refund" : "Estimated amount due"}: ${money(Math.abs(net))}\nTotal payments/credits: ${money(paid)}\nEstimated liability: ${money(n("taxLiability"))}`, status: "Tax refund estimated." };
  }
  if (routeSlug === "concrete-calculator") {
    const cubicFeet = n("concLength") * n("concWidth") * (n("concDepth") / 12);
    const yards = cubicFeet / 27 * (1 + n("concWaste") / 100);
    return { text: `Concrete needed: ${yards.toFixed(2)} cubic yards\nRaw volume: ${cubicFeet.toFixed(2)} cubic feet\nIncludes ${n("concWaste")}% waste.`, status: "Concrete calculated." };
  }
  if (routeSlug === "roof-pitch-calculator") {
    const rise = n("roofRise"), run = n("roofRun", 12);
    if(run<=0||rise<0)throw new Error('Enter a positive roof run and a nonnegative rise.');
    const angle = Math.atan(rise / run) * 180 / Math.PI;
    return { text: `Pitch: ${rise.toFixed(2)} / ${run.toFixed(2)}\nStandard pitch: ${(rise / run * 12).toFixed(2)} / 12\nAngle: ${angle.toFixed(2)} degrees\nSlope factor: ${Math.sqrt(1 + Math.pow(rise / run, 2)).toFixed(3)}`, status: "Roof pitch calculated." };
  }
  if (routeSlug === "roofing-calculator") {
    const flat = n("roofLength") * n("roofWidth");
    const factor = Math.sqrt(1 + Math.pow(n("roofPitch") / 12, 2));
    const area = flat * factor * (1 + n("roofWaste") / 100);
    return { text: `Roof area estimate: ${Math.ceil(area).toLocaleString("en-US")} sq ft\nRoofing squares: ${Math.ceil(area / 100)}\nPitch factor: ${factor.toFixed(3)}\nIncludes ${n("roofWaste")}% waste.`, status: "Roofing calculated." };
  }
  if (routeSlug === "graphing-calculator") {
    const expr = document.getElementById("graphExpr")?.value || "x";
    const min = n("graphMin", -5), max = n("graphMax", 5), step = Math.max(0.1, n("graphStep", 1));
    const rows = [];
    for (let x = min; x <= max + 1e-9 && rows.length < 80; x += step) rows.push(`x=${x.toFixed(3)}  y=${Number(mathValue(expr, x)).toFixed(6)}`);
    return { text: `f(x) = ${expr}\n\n${rows.join("\n")}`, status: "Function evaluated." };
  }
  if (routeSlug === "integral-calculator") {
    const expr = document.getElementById("integralExpr")?.value || "x";
    let a = n("integralA"), b = n("integralB", 1), steps = 1000;
    const h = (b - a) / steps;
    let sum = mathValue(expr, a) + mathValue(expr, b);
    for (let i = 1; i < steps; i++) sum += mathValue(expr, a + i * h) * (i % 2 ? 4 : 2);
    return { text: `Approx integral: ${(sum * h / 3).toFixed(8)}\nFunction: ${expr}\nBounds: ${a} to ${b}\nMethod: Simpson's rule`, status: "Integral calculated." };
  }
  if (routeSlug === "derivative-calculator") {
    const expr = document.getElementById("derivativeExpr")?.value || "x";
    const x = n("derivativeX"), h = 0.00001;
    const derivative = (mathValue(expr, x + h) - mathValue(expr, x - h)) / (2 * h);
    return { text: `f'(${x}) = ${derivative.toFixed(8)}\nf(${x}) = ${mathValue(expr, x).toFixed(8)}\nFunction: ${expr}`, status: "Derivative calculated." };
  }
  if (routeSlug === "algebra-calculator") {
    const equation = document.getElementById("algEquation")?.value || "";
    const cleaned = equation.replace(/\s+/g, "");
    if (cleaned.includes("=") && !cleaned.includes("^2")) {
      const [left, right] = cleaned.split("=");
      const f = x => mathValue(left, x) - mathValue(right, x);
      let lo = -100000, hi = 100000;
      if(f(lo)*f(hi)>0)throw new Error('No bracketed solution within -100000 to 100000. Check the equation.');
      for (let i = 0; i < 100; i++) { const mid = (lo + hi) / 2; if (f(lo) * f(mid) <= 0) hi = mid; else lo = mid; }
      return { text: `x ≈ ${((lo + hi) / 2).toFixed(8)}\nEquation: ${equation}`, status: "Equation solved." };
    }
    const poly = cleaned.replace("=0", "");
    const match = poly.match(/^([+-]?\d*\.?\d*)x\^2([+-]\d*\.?\d*)x([+-]\d*\.?\d*)$/);
    if (!match) throw new Error("Try a linear equation like 2x+5=17 or quadratic ax^2+bx+c=0.");
    const a = parseAlgebraCoefficient(match[1], 1), b = parseAlgebraCoefficient(match[2], 1), c = parseFloat(match[3]);
    const disc = b * b - 4 * a * c;
    if (disc < 0) return { text: `Discriminant: ${disc}\nNo real roots.`, status: "Quadratic solved." };
    return { text: `x1 = ${((-b + Math.sqrt(disc)) / (2 * a)).toFixed(8)}\nx2 = ${((-b - Math.sqrt(disc)) / (2 * a)).toFixed(8)}\nDiscriminant: ${disc}`, status: "Quadratic solved." };
  }
  if (routeSlug === "matrix-calculator") {
    const a = n("mA"), b = n("mB"), c = n("mC"), d = n("mD"), det = a * d - b * c;
    const inverse = det ? `Inverse:\n[${(d / det).toFixed(4)}  ${(-b / det).toFixed(4)}]\n[${(-c / det).toFixed(4)}  ${(a / det).toFixed(4)}]` : "Inverse: not available, determinant is 0.";
    return { text: `Matrix:\n[${a}  ${b}]\n[${c}  ${d}]\n\nDeterminant: ${det}\nTrace: ${a + d}\n${inverse}`, status: "Matrix calculated." };
  }
  if (routeSlug === "log-calculator") {
    const value = n("logValue", 100), base = n("logBase", 10);
    return { text: `log base ${base} of ${value} = ${(Math.log(value) / Math.log(base)).toFixed(10)}\nNatural log: ${Math.log(value).toFixed(10)}\nLog base 10: ${Math.log10(value).toFixed(10)}`, status: "Log calculated." };
  }
  if (routeSlug === "date-calculator") {
    const raw = document.getElementById("dateCalcStart")?.value;
    if (!raw) throw new Error("Choose a start date.");
    const date = new Date(raw + "T00:00:00");
    const days = n("dateCalcDays");
    date.setDate(date.getDate() + (document.getElementById("dateCalcOp")?.value === "subtract" ? -days : days));
    return { text: `Result date: ${date.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}`, status: "Date calculated." };
  }
  if (routeSlug === "business-days-calculator") {
    const startRaw = document.getElementById("bizStart")?.value, endRaw = document.getElementById("bizEnd")?.value;
    if (!startRaw || !endRaw) throw new Error("Choose both dates.");
    let start = new Date(startRaw + "T00:00:00"), end = new Date(endRaw + "T00:00:00");
    if (start > end) [start, end] = [end, start];
    if (!document.getElementById("bizIncludeEnd")?.checked) end.setDate(end.getDate() - 1);
    let days = 0, weekends = 0;
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) { const day = d.getDay(); if (day === 0 || day === 6) weekends++; else days++; }
    return { text: `Business days: ${days}\nWeekend days: ${weekends}\nCalendar span: ${Math.round((end - start) / 86400000) + 1} days`, status: "Business days calculated." };
  }
  if (routeSlug === "pregnancy-week-calculator") {
    const raw = document.getElementById("pregLmp")?.value;
    if (!raw) throw new Error("Choose the first day of the last menstrual period.");
    const lmp = new Date(raw + "T00:00:00"), today = new Date();
    const days = Math.max(0, Math.floor((today - lmp) / 86400000));
    const due = new Date(lmp); due.setDate(due.getDate() + 280 + (n("pregCycle", 28) - 28));
    return { text: `Pregnancy week: ${Math.floor(days / 7)} weeks ${days % 7} days\nEstimated due date: ${due.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}\nDays until due date: ${Math.round((due - today) / 86400000)}`, status: "Pregnancy week calculated." };
  }
  if (routeSlug === "baby-age-calculator") {
    const birthRaw = document.getElementById("babyBirth")?.value, asOfRaw = document.getElementById("babyAsOf")?.value;
    if (!birthRaw) throw new Error("Choose the baby birthday.");
    const birth = new Date(birthRaw + "T00:00:00"), asOf = asOfRaw ? new Date(asOfRaw + "T00:00:00") : new Date();
    const days = Math.max(0, Math.floor((asOf - birth) / 86400000));
    return { text: `Baby age: ${Math.floor(days / 365.2425)} years, ${Math.floor((days % 365.2425) / 30.44)} months, ${Math.floor((days % 365.2425) % 30.44)} days\nTotal days: ${days}\nTotal weeks: ${(days / 7).toFixed(1)}`, status: "Baby age calculated." };
  }
  if (routeSlug === "snow-day-calculator") {
    let score = n("snowInches") * 9 + Math.max(0, 32 - n("snowTemp")) * 1.5 + n("snowWind") * 0.8;
    if (document.getElementById("snowType")?.value === "college") score -= 10;
    if (document.getElementById("snowType")?.value === "work") score -= 18;
    const chance = Math.max(1, Math.min(99, Math.round(score)));
    return { text: `Estimated snow day chance: ${chance}%\nSnow: ${n("snowInches")} in\nTemperature: ${n("snowTemp")} F\nWind: ${n("snowWind")} mph\nFor entertainment and planning only.`, status: "Snow day estimated." };
  }
  if (routeSlug === "paint-calculator") {
    const wallArea = n("paintPerimeter") * n("paintHeight") - n("paintDoors") * 21 - n("paintWindows") * 15;
    const gallons = Math.max(0, wallArea) * n("paintCoats", 2) / 350;
    return { text: `Paint needed: ${Math.ceil(gallons)} gallons\nExact estimate: ${gallons.toFixed(2)} gallons\nPaintable area: ${Math.max(0, wallArea).toFixed(1)} sq ft\nAssumes 350 sq ft per gallon.`, status: "Paint calculated." };
  }
  if (routeSlug === "fha-loan-calculator") {
    const price = n("fhaPrice"), down = n("fhaDown"), loan = Math.max(0, price - down), mipRate = financialAssumptions?.fha?.upfrontMipRate ?? 0.0175, mip = loan * mipRate, total = loan + mip, months = n("fhaYears", 30) * 12, payment = monthPayment(total, n("fhaRate"), months);
    return { text: `Base loan: ${money(loan)}\nEstimated upfront FHA MIP: ${money(mip)}\nEstimated loan with MIP: ${money(total)}\nMonthly principal and interest: ${money(payment)}\n\nAssumption: ${(mipRate * 100).toFixed(2)}% upfront MIP. Verify current FHA rules before applying.`, status: "FHA loan estimated." };
  }
  if (routeSlug === "mortgage-refinance-calculator") {
    const balance = n("refiBalance"), months = n("refiYears", 25) * 12, current = monthPayment(balance, n("refiCurrentRate"), months), next = monthPayment(balance + n("refiCosts"), n("refiNewRate"), months), savings = current - next, breakEven = savings > 0 ? n("refiCosts") / savings : Infinity;
    return { text: `Current payment: ${money(current)}\nNew payment with closing costs: ${money(next)}\nMonthly savings: ${money(Math.max(0, savings))}\nBreak-even: ${Number.isFinite(breakEven) ? breakEven.toFixed(1) + " months" : "Not reached"}`, status: "Refinance compared." };
  }
  if (routeSlug === "pmi-calculator") {
    const price = n("pmiPrice"), down = n("pmiDown"), loan = Math.max(0, price - down), ltv = price ? loan / price * 100 : 0, monthly = loan * n("pmiRate", financialAssumptions?.mortgage?.defaultPmiRate ?? 0.6) / 100 / 12;
    return { text: `Loan amount: ${money(loan)}\nLoan-to-value: ${ltv.toFixed(2)}%\nEstimated monthly PMI: ${money(monthly)}\nEstimated annual PMI: ${money(monthly * 12)}`, status: "PMI estimated." };
  }
  if (routeSlug === "apr-calculator") {
    const amount = n("aprAmount"), months = n("aprYears", 5) * 12, rate = n("aprRate"), fees = n("aprFees"), payment = monthPayment(amount, rate, months), net = amount - fees;
    let low = 0, high = 100;
    for (let i = 0; i < 60; i++) { const mid = (low + high) / 2, r = mid / 100 / 12, pv = r ? payment * (1 - Math.pow(1 + r, -months)) / r : payment * months; if (pv > net) low = mid; else high = mid; }
    return { text: `Monthly payment: ${money(payment)}\nFinance charge: ${money(fees)}\nEstimated APR: ${high.toFixed(3)}%`, status: "APR estimated." };
  }
  if (routeSlug === "escrow-calculator") {
    const monthlyEscrow = (n("escrowTax") + n("escrowInsurance") + n("escrowHoa")) / 12;
    return { text: `Monthly escrow: ${money(monthlyEscrow)}\nPrincipal and interest: ${money(n("escrowPi"))}\nEstimated total housing payment: ${money(monthlyEscrow + n("escrowPi"))}`, status: "Escrow estimated." };
  }
  if (routeSlug === "tax-bracket-calculator" || routeSlug === "estimated-tax-calculator") {
    const status = document.getElementById(routeSlug === "tax-bracket-calculator" ? "bracketStatus" : "estStatus")?.value || "single";
    const income = routeSlug === "tax-bracket-calculator" ? n("bracketIncome") : Math.max(0, n("estIncome") - n("estDeductions"));
    const taxYear = "2026";
    const brackets = taxBracketData?.years?.[taxYear]?.[status];
    if(!brackets)throw new Error('Source-backed tax data is unavailable. Connect to the internet or download the calculator offline pack, then retry.');
    let tax = 0, previous = 0, marginal = 0.10;
    for (const [limit, rate] of brackets) { const taxable = Math.max(0, Math.min(income, limit) - previous); tax += taxable * rate; if (income > previous) marginal = rate; previous = limit; if (income <= limit) break; }
    const source = taxBracketData?.years?.[taxYear]?.source || "IRS federal income tax brackets";
    if (routeSlug === "estimated-tax-calculator") { const credits = n("estCredits"), withheld = n("estWithheld"), afterCredits = Math.max(0, tax - credits), net = withheld - afterCredits; return { text: `Tax year: ${taxYear}\nTaxable income: ${money(income)}\nEstimated federal tax: ${money(afterCredits)}\nMarginal bracket: ${(marginal * 100).toFixed(0)}%\n${net >= 0 ? "Estimated refund" : "Estimated amount due"}: ${money(Math.abs(net))}\n\nSource: ${source}. Federal estimate only; state tax and credits may differ.`, status: "Estimated tax calculated." }; }
    return { text: `Tax year: ${taxYear}\nEstimated federal tax: ${money(tax)}\nEffective tax rate: ${income ? (tax / income * 100).toFixed(2) : "0.00"}%\nMarginal bracket: ${(marginal * 100).toFixed(0)}%\nTaxable income: ${money(income)}\n\nSource: ${source}. Federal estimate only.`, status: "Tax bracket estimated." };
  }
  if (routeSlug === "profit-margin-calculator") {
    const revenue = n("marginRevenue"), cogs = n("marginCogs"), opex = n("marginOpex"), gross = revenue - cogs, net = gross - opex;
    return { text: `Gross profit: ${money(gross)}\nGross margin: ${revenue ? (gross / revenue * 100).toFixed(2) : "0.00"}%\nNet profit: ${money(net)}\nNet margin: ${revenue ? (net / revenue * 100).toFixed(2) : "0.00"}%`, status: "Profit margin calculated." };
  }
  if (routeSlug === "travel-time-calculator") {
    const distance = n("travelDistance"), speed = n("travelSpeed", 1);
    if (distance < 0 || speed <= 0) throw new Error("Distance cannot be negative and speed must be greater than zero.");
    const hours = distance / speed + n("travelStops") / 60, totalMinutes = Math.max(0, Math.round(hours * 60)), whole = Math.floor(totalMinutes / 60), minutes = totalMinutes % 60, departure = document.getElementById("travelDeparture")?.value || "08:00";
    const [dh, dm] = departure.split(":").map(Number), arrival = new Date(2000, 0, 1, dh, dm); arrival.setMinutes(arrival.getMinutes() + Math.round(hours * 60));
    return { text: `Driving time: ${whole}h ${minutes}m\nDistance: ${distance} miles\nEstimated arrival: ${arrival.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`, status: "Travel time calculated." };
  }
  if (["mulch-calculator", "gravel-calculator"].includes(routeSlug)) {
    const prefix = routeSlug === "mulch-calculator" ? "mulch" : "gravel", area = n(prefix + "Length") * n(prefix + "Width"), cubicFeet = area * n(prefix + "Depth") / 12, yards = cubicFeet / 27;
    if (routeSlug === "mulch-calculator") return { text: `Volume: ${yards.toFixed(2)} cubic yards\nEstimated bags: ${Math.ceil(cubicFeet / n("mulchBag", 2))} bags\nArea: ${area.toFixed(2)} sq ft`, status: "Mulch calculated." };
    return { text: `Volume: ${yards.toFixed(2)} cubic yards\nEstimated weight: ${(yards * n("gravelDensity", 1.4)).toFixed(2)} tons\nArea: ${area.toFixed(2)} sq ft`, status: "Gravel calculated." };
  }
  if (routeSlug === "square-footage-calculator") { const area = n("sqLength") * n("sqWidth"); return { text: `Area: ${area.toFixed(2)} square feet\nPerimeter: ${(2 * (n("sqLength") + n("sqWidth"))).toFixed(2)} feet`, status: "Square footage calculated." }; }
  if (routeSlug === "drywall-calculator") { const wallArea = 2 * (n("dryLength") + n("dryWidth")) * n("dryHeight") - n("dryOpenings"), sheets = Math.ceil(Math.max(0, wallArea) * (1 + n("dryWaste") / 100) / 32); return { text: `Drywall area: ${Math.max(0, wallArea).toFixed(1)} sq ft\n4x8 sheets: ${sheets}\nApproximate screws: ${sheets * 32}`, status: "Drywall calculated." }; }
  if (routeSlug === "flooring-calculator") { const area = n("floorLength") * n("floorWidth"), needed = area * (1 + n("floorWaste") / 100); return { text: `Room area: ${area.toFixed(2)} sq ft\nWith waste: ${needed.toFixed(2)} sq ft\nBoxes needed: ${Math.ceil(needed / n("floorBox", 20))}`, status: "Flooring calculated." }; }
  if (routeSlug === "stair-calculator") { const risers = Math.max(1, Math.round(n("stairRise") / n("stairRiser", 7.5))), actual = n("stairRise") / risers, treads = Math.max(0, risers - 1), run = treads * n("stairTread", 10.5), angle = Math.atan(actual / n("stairTread", 10.5)) * 180 / Math.PI; return { text: `Risers: ${risers}\nActual riser height: ${actual.toFixed(2)} in\nTreads: ${treads}\nTotal run: ${run.toFixed(2)} in\nStair angle: ${angle.toFixed(1)}°`, status: "Stair layout calculated." }; }
  if (routeSlug === "fence-calculator") { const length = n("fenceLength"), gates = n("fenceGates"), postCount = Math.ceil(length / n("fenceSpacing", 8)) + 1, panels = Math.ceil(Math.max(0, length - gates * n("fenceGateWidth")) / n("fencePanel", 8)); return { text: `Posts: ${postCount}\nPanels: ${panels}\nGates: ${gates}\nFence length: ${length.toFixed(1)} ft`, status: "Fence materials estimated." }; }
  if (routeSlug === "simplify-fractions-calculator") { const a = Math.trunc(n("fracNumerator")), b = Math.trunc(n("fracDenominator")); if (!b) throw new Error("Denominator cannot be zero."); const g = (x, y) => { x = Math.abs(x); y = Math.abs(y); while (y) [x, y] = [y, x % y]; return x || 1; }; const d = g(a, b); return { text: `Simplified fraction: ${a / d}/${b / d}\nDecimal: ${(a / b).toFixed(8)}\nPercentage: ${(a / b * 100).toFixed(2)}%`, status: "Fraction simplified." }; }
  if (["gcf-calculator", "lcm-calculator"].includes(routeSlug)) { const values = (document.getElementById(routeSlug === "gcf-calculator" ? "gcfNumbers" : "lcmNumbers")?.value || "").split(",").map(Number).map(Math.abs).filter(Number.isFinite).filter(Boolean); if (!values.length) throw new Error("Enter comma-separated whole numbers."); const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; }; const g = values.reduce(gcd), l = values.reduce((a, b) => a / gcd(a, b) * b); return { text: `${routeSlug === "gcf-calculator" ? "Greatest common factor" : "Least common multiple"}: ${routeSlug === "gcf-calculator" ? g : l}\nNumbers: ${values.join(", ")}`, status: "Number result calculated." }; }
  if (routeSlug === "degrees-to-radians-converter") { const degrees = n("angleDegrees"), radians = n("angleRadians"); const active = document.activeElement?.id === "angleRadians" ? radians * 180 / Math.PI : degrees * Math.PI / 180; return { text: `Degrees: ${(document.activeElement?.id === "angleRadians" ? active : degrees).toFixed(8)}\nRadians: ${(document.activeElement?.id === "angleRadians" ? radians : active).toFixed(8)}`, status: "Angle converted." }; }
  if (routeSlug === "tile-calculator") {
    const area = n("tileLength") * n("tileWidth");
    const tileArea = n("tileLenIn") * n("tileWidIn") / 144;
    const tiles = area / tileArea * (1 + n("tileWaste") / 100);
    return { text: `Tiles needed: ${Math.ceil(tiles)}\nArea: ${area.toFixed(2)} sq ft\nTile area: ${tileArea.toFixed(3)} sq ft\nIncludes ${n("tileWaste")}% waste.`, status: "Tile calculated." };
  }
  return null;
}

function utilityMarkup(routeSlug) {
  const textArea = `<label class="wide-field">Input<textarea id="utilityInput" rows="7" placeholder="Paste or type here"></textarea></label>`;
  const outputArea = `<label class="wide-field">Output<textarea id="utilityOutput" rows="7" readonly aria-live="polite" aria-label="Tool result"></textarea></label>`;
  if (extendedCalculatorSlugs.has(routeSlug)) return extendedCalculatorMarkup(routeSlug, outputArea);
  if (routeSlug === "color-picker") return `<label>Pick color<input id="colorPick" type="color" value="#14b8a6" /></label><label>HEX<input id="utilityInput" value="#14b8a6" /></label>${outputArea}`;
  if (routeSlug === "password-generator") return `<label>Length<input id="passwordLength" type="number" min="8" max="128" value="18" /></label><label><input id="passwordSymbols" type="checkbox" checked /> Include symbols</label>${outputArea}`;
  if (routeSlug === "uuid-generator") return `<label>How many?<input id="uuidCount" type="number" min="1" max="100" value="5" /></label>${outputArea}`;
  if (routeSlug === "hash-generator") return `<label>Algorithm<select id="hashAlgorithm"><option value="SHA-256">SHA-256</option><option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option><option value="SHA-1">SHA-1 (legacy)</option></select></label><p class="muted wide-field">Real Web Crypto digests. SHA-1 is not recommended for security-sensitive applications. MD5 is not provided.</p>${textArea}${outputArea}`;
  if(routeSlug === "json-diff")return `<label>Original JSON<textarea id="utilityInput" rows="8">{"name":"Alice","active":true}</textarea></label><label>Updated JSON<textarea id="jsonRight" rows="8">{"name":"Alice","active":false}</textarea></label>${outputArea}`;
  if (routeSlug === "case-converter") return `<label>Case<select id="caseMode"><option value="upper">UPPERCASE</option><option value="lower">lowercase</option><option value="title">Title Case</option><option value="sentence">Sentence case</option><option value="slug">slug-case</option></select></label>${textArea}${outputArea}`;
  if (routeSlug === "remove-duplicate-lines") return `<label><input id="dedupeCase" type="checkbox" /> Ignore case</label><label><input id="dedupeTrim" type="checkbox" checked /> Trim whitespace</label>${textArea}${outputArea}`;
  if (routeSlug === "text-to-slug") return `<label>Separator<select id="slugSeparator"><option value="-">Hyphen</option><option value="_">Underscore</option></select></label>${textArea}${outputArea}`;
  if (routeSlug === "lorem-ipsum-generator") return `<label>Paragraphs<input id="loremParagraphs" type="number" min="1" max="20" value="3" /></label><label>Sentences per paragraph<input id="loremSentences" type="number" min="1" max="12" value="4" /></label>${outputArea}`;
  if (routeSlug === "find-and-replace") return `<label>Find<input id="findText" /></label><label>Replace with<input id="replaceText" /></label><label><input id="replaceCase" type="checkbox" /> Case sensitive</label>${textArea}${outputArea}`;
  if (routeSlug === "url-encoder-decoder") return `<label>Mode<select id="urlMode"><option value="encode">Encode</option><option value="decode">Decode</option></select></label>${textArea}${outputArea}`;
  if (routeSlug === "jwt-decoder") return `<label class="wide-field">JWT<textarea id="utilityInput" rows="7" placeholder="Paste header.payload.signature"></textarea></label>${outputArea}`;
  if (routeSlug === "number-to-words") return `<label>Number<input id="utilityInput" type="number" value="12345" /></label>${outputArea}`;
  if (routeSlug === "roman-numeral-converter") return `<label>Mode<select id="romanMode"><option value="toRoman">Number to Roman</option><option value="fromRoman">Roman to Number</option></select></label><label>Value<input id="utilityInput" value="2026" /></label>${outputArea}`;
  if (routeSlug === "binary-hex-decimal-converter") return `<label>Input base<select id="numberBase"><option value="10">Decimal</option><option value="2">Binary</option><option value="16">Hex</option></select></label><label>Value<input id="utilityInput" value="255" /></label>${outputArea}`;
  if (routeSlug === "barcode-generator") return `<label>Barcode text<input id="utilityInput" value="FORMATNEST123" /></label>${outputArea}`;
  if (routeSlug === "qr-code-reader") return `<label class="wide-field">QR image<input id="qrReadFile" type="file" accept="image/png,image/jpeg,image/webp,image/bmp" /></label><canvas id="qrReadCanvas" width="320" height="320" hidden></canvas>${outputArea}`;
  if (routeSlug === "qr-code-generator") return `<label class="wide-field">QR text<input id="utilityInput" value="https://wattcrunch.tech/" /></label><label>Size<input id="qrSize" type="number" min="160" max="1200" value="320" /></label><label>Foreground<input id="qrForeground" type="color" value="#0f766e" /></label><label>Background<input id="qrBackground" type="color" value="#ffffff" /></label><canvas id="utilityCanvas" width="320" height="320" aria-label="QR preview"></canvas>${outputArea}`;
  if (routeSlug === "text-to-pdf") return `<label class="wide-field">Text<textarea id="utilityInput" rows="9" placeholder="Type or paste text to turn into a PDF"></textarea></label>${outputArea}`;
  if (routeSlug === "base64-to-image") return `<label class="wide-field">Base64 image<textarea id="utilityInput" rows="7" placeholder="Paste data:image/png;base64,... or raw base64"></textarea></label><label>Output extension<select id="base64ImageFormat"><option value="png">PNG</option><option value="jpg">JPG</option><option value="webp">WEBP</option></select></label>${outputArea}`;
  if (routeSlug === "invoice-generator") return `<label>Invoice number<input id="invoiceNumber" value="INV-001" /></label><label>Client<input id="invoiceClient" placeholder="Client name" /></label><label>Amount<input id="invoiceAmount" type="number" value="100" step="any" /></label><label>Currency<input id="invoiceCurrency" value="USD" /></label><label class="wide-field">Notes<textarea id="utilityInput" rows="4" placeholder="Service description or payment notes"></textarea></label>${outputArea}`;
  if (routeSlug === "csv-splitter") return `<label>Rows per file<input id="csvRows" type="number" min="1" value="100" /></label>${textArea}${outputArea}`;
  if (routeSlug === "json-to-excel") return `${textArea}${outputArea}`;
  if (routeSlug === "excel-to-json") return `<label class="wide-field">Excel/CSV file<input id="excelFile" type="file" accept=".xlsx,.xls,.csv,text/csv" /></label>${outputArea}`;
  if (routeSlug === "regex-tester") return `<label>Pattern<input id="regexPattern" placeholder="\\bword\\b" /></label><label>Flags<input id="regexFlags" value="gi" /></label>${textArea}${outputArea}`;
  if (routeSlug === "timestamp-converter" || routeSlug === "unix-time-converter") return `<label>Timestamp or date<input id="utilityInput" value="${Math.floor(Date.now() / 1000)}" /></label>${outputArea}`;
  if (routeSlug === "date-difference-calculator") return `<label>Start date<input id="dateStart" type="date" /></label><label>End date<input id="dateEnd" type="date" /></label><label><input id="includeEndDate" type="checkbox" /> Include end date</label>${outputArea}`;
  if (routeSlug === "countdown-timer") return `<label>Target date and time<input id="countdownTarget" type="datetime-local" /></label>${outputArea}`;
  if (routeSlug === "working-days-calculator") return `<label>Start date<input id="dateStart" type="date" /></label><label>End date<input id="dateEnd" type="date" /></label><label><input id="excludeWeekends" type="checkbox" checked /> Exclude weekends</label>${outputArea}`;
  if (routeSlug === "ip-address-lookup") return `<label>IP address<input id="utilityInput" placeholder="8.8.8.8 or leave blank for your IP" /></label>${outputArea}`;
  if (routeSlug === "dns-lookup") return `<label>Domain<input id="utilityInput" value="wattcrunch.tech" /></label><label>Record type<select id="dnsType"><option>A</option><option>AAAA</option><option>CNAME</option><option>MX</option><option>TXT</option><option>NS</option></select></label>${outputArea}`;
  if (routeSlug === "whois-lookup") return `<label>Domain<input id="utilityInput" value="wattcrunch.tech" /></label>${outputArea}`;
  if (routeSlug === "random-number-generator") return `<label>Minimum<input id="randomMin" type="number" value="1" /></label><label>Maximum<input id="randomMax" type="number" value="100" /></label><label>How many?<input id="randomCount" type="number" min="1" max="200" value="1" /></label><label><input id="randomUnique" type="checkbox" /> No repeats</label>${outputArea}`;
  if (routeSlug === "dice-roller") return `<label>Dice sides<select id="diceSides"><option>4</option><option selected>6</option><option>8</option><option>10</option><option>12</option><option>20</option><option>100</option></select></label><label>Number of dice<input id="diceCount" type="number" min="1" max="30" value="2" /></label><label>Modifier<input id="diceMod" type="number" value="0" /></label>${outputArea}`;
  if (routeSlug === "random-name-picker" || routeSlug === "shuffle-list" || routeSlug === "random-team-generator" || routeSlug === "spin-the-wheel") {
    const defaults = routeSlug === "random-team-generator" ? "Ayesha\nBilal\nHassan\nSara\nOmar\nNoor" : "Option A\nOption B\nOption C\nOption D";
    return `<label class="wide-field">Items<textarea id="utilityInput" rows="8" placeholder="One item per line">${defaults}</textarea></label>${routeSlug === "random-team-generator" ? '<label>Teams<input id="teamCount" type="number" min="2" max="20" value="2" /></label>' : ""}${outputArea}`;
  }
  if (routeSlug === "truth-or-dare-generator") return `<label>Mode<select id="partyMode"><option value="mixed">Truth or dare</option><option value="truth">Truth only</option><option value="dare">Dare only</option></select></label><label>Tone<select id="partyTone"><option value="friendly">Friendly</option><option value="party">Party</option></select></label>${outputArea}`;
  if (routeSlug === "country-flag-generator") return `<label>Country<select id="countrySelect">${countryOptions()}</select></label>${outputArea}`;
  if (routeSlug === "caption-generator") return `<label>Topic<input id="captionTopic" placeholder="coffee shop, travel, fitness..." /></label><label>Tone<select id="captionTone"><option>friendly</option><option>funny</option><option>professional</option><option>inspirational</option></select></label><label>Platform<select id="captionPlatform"><option>Instagram</option><option>TikTok</option><option>LinkedIn</option><option>Facebook</option></select></label>${outputArea}`;
  if (routeSlug === "meme-text-generator") return `<label class="wide-field">Image<input id="memeFile" type="file" accept="image/png,image/jpeg,image/webp" /></label><label>Top text<input id="memeTop" value="WHEN YOU FIND" /></label><label>Bottom text<input id="memeBottom" value="THE PERFECT TOOL" /></label><canvas id="memeCanvas" width="600" height="420" aria-label="Meme preview"></canvas>${outputArea}`;
  if (routeSlug === "hex-rgb-converter") return `<label>HEX or RGB<input id="utilityInput" value="#087f8c" placeholder="#087f8c or rgb(8,127,140)" /></label>${outputArea}`;
  if (routeSlug === "palette-generator") return `<label>Base color<input id="colorPick" type="color" value="#087f8c" /></label><label>Palette type<select id="paletteMode"><option value="analogous">Analogous</option><option value="complementary">Complementary</option><option value="triadic">Triadic</option><option value="monochrome">Monochrome</option></select></label>${outputArea}`;
  if (routeSlug === "gradient-generator") return `<label>Start color<input id="gradientStart" type="color" value="#087f8c" /></label><label>End color<input id="gradientEnd" type="color" value="#f26d5b" /></label><label>Angle<input id="gradientAngle" type="number" value="135" /></label>${outputArea}`;
  if (routeSlug === "contrast-checker") return `<label>Text color<input id="contrastText" type="color" value="#15212f" /></label><label>Background<input id="contrastBg" type="color" value="#ffffff" /></label>${outputArea}`;
  if (routeSlug === "bmi-calculator") return `<label>Units<select id="bmiUnits"><option value="metric">Metric: kg and cm</option><option value="imperial">Imperial: lb, ft, in</option></select></label><label>Weight kg<input id="weightKg" type="number" value="70" step="0.1" /></label><label>Height cm<input id="heightCm" type="number" value="175" step="0.1" /></label><label>Weight lb<input id="weightLb" type="number" value="154" step="0.1" /></label><label>Feet<input id="heightFt" type="number" value="5" min="0" step="1" /></label><label>Inches<input id="heightIn" type="number" value="9" min="0" max="11" step="0.1" /></label>${outputArea}`;
  if (routeSlug === "bmr-calculator" || routeSlug === "tdee-calculator" || routeSlug === "calorie-macro-calculator") return `<label>Sex<select id="healthSex"><option value="male">Male</option><option value="female">Female</option></select></label><label>Age<input id="healthAge" type="number" value="30" /></label><label>Weight kg<input id="weightKg" type="number" value="70" step="0.1" /></label><label>Height cm<input id="heightCm" type="number" value="175" step="0.1" /></label><label>Activity<select id="activityLevel"><option value="1.2">Sedentary</option><option value="1.375">Light</option><option value="1.55" selected>Moderate</option><option value="1.725">Very active</option><option value="1.9">Athlete</option></select></label>${routeSlug === "calorie-macro-calculator" ? '<label>Goal<select id="macroGoal"><option value="maintain">Maintain</option><option value="cut">Fat loss</option><option value="bulk">Muscle gain</option></select></label>' : ""}${outputArea}`;
  if (routeSlug === "body-fat-estimator") return `<label>Sex<select id="healthSex"><option value="male">Male</option><option value="female">Female</option></select></label><label>Height cm<input id="heightCm" type="number" value="175" step="0.1" /></label><label>Neck cm<input id="neckCm" type="number" value="38" step="0.1" /></label><label>Waist cm<input id="waistCm" type="number" value="85" step="0.1" /></label><label>Hip cm<input id="hipCm" type="number" value="95" step="0.1" /></label>${outputArea}`;
  if (routeSlug === "ideal-weight-calculator") return `<label>Sex<select id="healthSex"><option value="male">Male</option><option value="female">Female</option></select></label><label>Height cm<input id="heightCm" type="number" value="175" step="0.1" /></label>${outputArea}`;
  if (routeSlug === "pregnancy-due-date-calculator") return `<label>First day of last period<input id="periodStart" type="date" /></label><label>Cycle length days<input id="cycleLength" type="number" value="28" min="20" max="45" /></label>${outputArea}`;
  if (routeSlug === "ovulation-calculator") return `<label>First day of last period<input id="periodStart" type="date" /></label><label>Cycle length days<input id="cycleLength" type="number" value="28" min="20" max="45" /></label>${outputArea}`;
  if (routeSlug === "random-date-generator") return `<label>Start date<input id="dateStart" type="date" /></label><label>End date<input id="dateEnd" type="date" /></label>${outputArea}`;
  if (routeSlug === "tip-calculator") return `<label>Bill amount ($)<input id="tipBill" type="number" value="50" step="0.01" min="0" /></label><label>Tip %<input id="tipPct" type="number" value="18" step="1" min="0" max="100" /></label><label>Split between<input id="tipParty" type="number" value="1" step="1" min="1" /></label>${outputArea}`;
  if (routeSlug === "scientific-calculator") return `<label>Expression<input id="sciExpr" type="text" value="sqrt(144) + pi * 2" placeholder="e.g. sin(30) + sqrt(16)" /></label>${outputArea}`;
  if (routeSlug === "online-stopwatch") return `<div id="swDisplay" style="font-size:3rem;font-weight:800;letter-spacing:.05em;text-align:center;padding:24px 0;font-variant-numeric:tabular-nums">00:00.0</div><div style="display:flex;gap:8px;justify-content:center;margin-bottom:12px"><button type="button" id="swStart" class="button primary">Start</button><button type="button" id="swStop" class="button secondary">Stop</button><button type="button" id="swReset" class="button secondary">Reset</button></div><textarea id="swLaps" rows="4" readonly style="width:100%;resize:vertical" placeholder="Lap times appear here..."></textarea>${outputArea}`;
  if (routeSlug === "what-is-my-ip") return `<p style="color:var(--muted);font-size:.9em;margin:0 0 8px">Click <strong>Look Up</strong> to detect your public IP address and location.</p>${outputArea}`;
  if (routeSlug === "pomodoro-timer") return `<label>Work (min)<input id="pomWork" type="number" value="25" min="1" max="120" /></label><label>Break (min)<input id="pomBreak" type="number" value="5" min="1" max="60" /></label><div id="pomDisplay" style="font-size:3.5rem;font-weight:800;letter-spacing:.05em;text-align:center;padding:20px 0;font-variant-numeric:tabular-nums">25:00</div><p id="pomLabel" style="text-align:center;color:var(--muted);margin:0 0 16px">Focus session</p><div style="display:flex;gap:8px;justify-content:center;margin-bottom:12px"><button type="button" id="pomStart" class="button primary">Start</button><button type="button" id="pomPause" class="button secondary">Pause</button><button type="button" id="pomReset" class="button secondary">Reset</button></div>${outputArea}`;
  if (routeSlug === "mortgage-calculator") return `<label>Home price ($)<input id="mortPrice" type="number" value="300000" step="1000" /></label><label>Down payment ($)<input id="mortDown" type="number" value="60000" step="1000" /></label><label>Annual interest rate (%)<input id="mortRate" type="number" value="6.5" step="0.01" /></label><label>Loan term (years)<select id="mortTerm"><option value="30" selected>30 years</option><option value="20">20 years</option><option value="15">15 years</option><option value="10">10 years</option></select></label>${outputArea}`;
  if (routeSlug === "gpa-calculator") return `<div id="gpaRows"><div class="gpa-row" style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;margin-bottom:6px"><select class="gpa-grade"><option>A+</option><option selected>A</option><option>A-</option><option>B+</option><option>B</option><option>B-</option><option>C+</option><option>C</option><option>C-</option><option>D</option><option>F</option></select><input class="gpa-credits" type="number" value="3" min="0.5" max="6" step="0.5" placeholder="Credits"/><button type="button" class="mini-button gpa-del">X</button></div></div><button type="button" id="gpaAddRow" class="mini-button" style="margin-bottom:12px">+ Add course</button>${outputArea}`;
  if (routeSlug === "grade-calculator") return `<div id="gradeRows"><div class="grade-row" style="display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:8px;margin-bottom:6px"><input class="grade-name" type="text" value="Midterm" placeholder="Assignment"/><input class="grade-score" type="number" value="85" min="0" max="100" step="any" placeholder="Score"/><input class="grade-weight" type="number" value="40" min="0" max="100" step="any" placeholder="Weight %"/><button type="button" class="mini-button grade-del">X</button></div><div class="grade-row" style="display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:8px;margin-bottom:6px"><input class="grade-name" type="text" value="Final" placeholder="Assignment"/><input class="grade-score" type="number" value="91" min="0" max="100" step="any" placeholder="Score"/><input class="grade-weight" type="number" value="60" min="0" max="100" step="any" placeholder="Weight %"/><button type="button" class="mini-button grade-del">X</button></div></div><button type="button" id="gradeAddRow" class="mini-button" style="margin-bottom:12px">+ Add assignment</button>${outputArea}`;
  if (routeSlug === "compound-interest-calculator") return `<label>Principal ($)<input id="ciPrincipal" type="number" value="10000" step="100" /></label><label>Annual interest rate (%)<input id="ciRate" type="number" value="7" step="0.1" /></label><label>Compounding<select id="ciFreq"><option value="12" selected>Monthly</option><option value="4">Quarterly</option><option value="2">Semi-annually</option><option value="1">Annually</option><option value="365">Daily</option></select></label><label>Years<input id="ciYears" type="number" value="10" step="1" min="1" /></label>${outputArea}`;
  if (routeSlug === "sleep-calculator") return `<label>Mode<select id="sleepMode"><option value="wake">I want to wake at...</option><option value="sleep">I want to sleep at...</option></select></label><label>Time<input id="sleepTime" type="time" value="07:00" /></label>${outputArea}`;
  if (routeSlug === "hours-calculator") return `<label>Start time<input id="hoursStart" type="time" value="09:00" /></label><label>End time<input id="hoursEnd" type="time" value="17:30" /></label><label>Break (minutes)<input id="hoursBreak" type="number" value="30" min="0" step="5" /></label>${outputArea}`;
  if (routeSlug === "typing-speed-test") return `<p id="typingPrompt" style="background:var(--panel);padding:16px;border-radius:8px;font-size:1rem;line-height:1.7;letter-spacing:.01em;margin:0 0 12px;min-height:80px"></p><textarea id="typingInput" rows="4" style="width:100%;resize:none" placeholder="Start typing the text above..." disabled></textarea>${outputArea}`;
  if (routeSlug === "percentage-change-calculator") return `<label>Original value<input id="pctOriginal" type="number" value="80" step="any" /></label><label>New value<input id="pctNew" type="number" value="100" step="any" /></label>${outputArea}`;
  if (routeSlug === "aspect-ratio-calculator") return `<label>Width (px)<input id="arWidth" type="number" value="1920" min="1" /></label><label>Height (px)<input id="arHeight" type="number" value="1080" min="1" /></label><label>Mode<select id="arMode"><option value="ratio">Get ratio</option><option value="height">Find height from width</option><option value="width">Find width from height</option></select></label><label id="arTarget2Wrap">Target width (for height calc)<input id="arTargetW" type="number" value="1280" /></label><label id="arTarget3Wrap">Target height (for width calc)<input id="arTargetH" type="number" value="720" /></label>${outputArea}`;
  if (routeSlug === "salary-calculator") return `<label>Amount<input id="salAmount" type="number" value="25" step="0.01" min="0" /></label><label>Per<select id="salPer"><option value="hour" selected>Hour</option><option value="day">Day</option><option value="week">Week</option><option value="biweek">Bi-weekly</option><option value="month">Month</option><option value="year">Year</option></select></label><label>Hours/week<input id="salHours" type="number" value="40" step="0.5" /></label><label>Days/week<input id="salDays" type="number" value="5" step="1" /></label>${outputArea}`;
  if (routeSlug === "standard-deviation-calculator") return `<label>Numbers (comma or newline separated)<textarea id="sdNumbers" rows="4" style="width:100%">10, 20, 30, 40, 50</textarea></label><label>Type<select id="sdType"><option value="population">Population (σ)</option><option value="sample" selected>Sample (s)</option></select></label>${outputArea}`;
  if (routeSlug === "roi-calculator") return `<label>Initial investment ($)<input id="roiInit" type="number" value="10000" step="100" /></label><label>Final value ($)<input id="roiFinal" type="number" value="13500" step="100" /></label><label>Time period (years)<input id="roiYears" type="number" value="3" step="0.5" min="0" /></label>${outputArea}`;
  if (routeSlug === "days-until-calculator") return `<label>Target date<input id="daysUntilDate" type="date" /></label><label>Event name (optional)<input id="daysUntilName" type="text" placeholder="e.g. Christmas, Birthday" /></label>${outputArea}`;
  if (routeSlug === "text-repeater") return `<label>Text to repeat<textarea id="repeatText" rows="3" style="width:100%">Hello Wattcrunch!</textarea></label><label>Repeat<input id="repeatCount" type="number" value="5" min="1" max="1000" /></label><label>Separator<input id="repeatSep" type="text" value=" " placeholder="Space, comma, newline..." /></label><label>Separator preset<select id="repeatSepPreset"><option value=" ">Space</option><option value=", ">Comma</option><option value="\n">New line</option><option value="\n\n">Blank line</option><option value="">None</option></select></label>${outputArea}`;
  if (routeSlug === "calorie-deficit-calculator") return `<label>Current weight (kg)<input id="cdWeight" type="number" value="80" step="0.1" /></label><label>Goal weight (kg)<input id="cdGoal" type="number" value="72" step="0.1" /></label><label>Weekly weight loss target (kg)<select id="cdRate"><option value="0.25">0.25 kg/week (gentle)</option><option value="0.5" selected>0.5 kg/week (moderate)</option><option value="0.75">0.75 kg/week (fast)</option><option value="1">1 kg/week (aggressive)</option></select></label><label>Daily calories burned (TDEE)<input id="cdTdee" type="number" value="2000" step="50" /></label>${outputArea}`;
  if (routeSlug === "retirement-calculator") return `<label>Current age<input id="retAge" type="number" value="30" min="18" max="80" step="1" required /></label><label>Retirement age<input id="retRetireAge" type="number" value="65" min="40" max="90" step="1" required /></label><label>Current savings ($)<input id="retSavings" type="number" value="20000" min="0" max="1000000000000" step="any" required /></label><label>Monthly contribution ($)<input id="retMonthly" type="number" value="500" min="0" max="1000000000" step="any" required /></label><label>Annual return (%)<input id="retRate" type="number" value="7" min="-100" max="100" step="any" required /></label>${outputArea}`;
  if (routeSlug === "discount-calculator") return `<label>Original price ($)<input id="discOriginal" type="number" value="120" step="0.01" min="0" /></label><label>Discount (%)<input id="discPct" type="number" value="25" step="0.1" min="0" max="100" /></label>${outputArea}`;
  if (routeSlug === "average-calculator") return `<label>Numbers (comma or newline separated)<textarea id="avgNumbers" rows="4" style="width:100%">10, 25, 38, 42, 55, 67</textarea></label>${outputArea}`;
  if (routeSlug === "px-to-rem-converter") return `<label>Pixel value (px)<input id="pxValue" type="number" value="16" step="0.5" /></label><label>Base font size (px)<input id="pxBase" type="number" value="16" step="1" /></label><label>Mode<select id="pxMode"><option value="px-to-rem">px → rem</option><option value="rem-to-px">rem → px</option></select></label>${outputArea}`;
  if (routeSlug === "fraction-calculator") return `<label>Numerator 1<input id="fn1" type="number" value="1" /></label><label>Denominator 1<input id="fd1" type="number" value="2" /></label><label>Operation<select id="fop"><option value="+">Add (+)</option><option value="-">Subtract (-)</option><option value="*">Multiply (×)</option><option value="/">Divide (÷)</option></select></label><label>Numerator 2<input id="fn2" type="number" value="3" /></label><label>Denominator 2<input id="fd2" type="number" value="4" /></label>${outputArea}`;
  if (routeSlug === "sales-tax-calculator") return `<label>Mode<select id="stMode"><option value="add">Add tax to price</option><option value="remove">Remove tax from total (reverse)</option></select></label><label>Amount ($)<input id="stPrice" type="number" value="49.99" step="0.01" min="0" /></label><label>Tax rate (%)<input id="stRate" type="number" value="8.5" step="0.1" min="0" /></label>${outputArea}`;
  if (routeSlug === "paycheck-calculator") return `<label>Gross pay ($)<input id="pcGross" type="number" value="5000" step="0.01" min="0" /></label><label>Pay period<select id="pcPeriod"><option value="weekly">Weekly</option><option value="biweekly" selected>Bi-weekly</option><option value="semimonthly">Semi-monthly</option><option value="monthly">Monthly</option><option value="annual">Annual</option></select></label><label>Federal tax rate (%)<input id="pcFed" type="number" value="22" step="0.1" min="0" max="100" /></label><label>State tax rate (%)<input id="pcState" type="number" value="5" step="0.1" min="0" max="100" /></label><label>Other deductions ($)<input id="pcOther" type="number" value="200" step="0.01" min="0" /></label>${outputArea}`;
  if (routeSlug === "time-calculator") return `<label>Hours<input id="tcH1" type="number" value="3" min="0" /></label><label>Minutes<input id="tcM1" type="number" value="45" min="0" max="59" /></label><label>Seconds<input id="tcS1" type="number" value="0" min="0" max="59" /></label><label>Operation<select id="tcOp"><option value="+">Add (+)</option><option value="-">Subtract (-)</option></select></label><label>Hours<input id="tcH2" type="number" value="1" min="0" /></label><label>Minutes<input id="tcM2" type="number" value="30" min="0" max="59" /></label><label>Seconds<input id="tcS2" type="number" value="0" min="0" max="59" /></label>${outputArea}`;
  if (routeSlug === "quadratic-solver") return `<label>a (coefficient of x²)<input id="qaA" type="number" value="1" step="any" /></label><label>b (coefficient of x)<input id="qaB" type="number" value="-5" step="any" /></label><label>c (constant)<input id="qaC" type="number" value="6" step="any" /></label>${outputArea}`;
  if (routeSlug === "triangle-calculator") return `<label>Known values<select id="triMode"><option value="sss">3 sides (SSS)</option><option value="sas">2 sides + included angle (SAS)</option><option value="asa">2 angles + included side (ASA)</option></select></label><label>Side a<input id="triA" type="number" value="5" step="any" min="0" /></label><label>Side b<input id="triB" type="number" value="7" step="any" min="0" /></label><label>Side c / Angle C (°)<input id="triC" type="number" value="9" step="any" /></label>${outputArea}`;
  if (routeSlug === "ratio-calculator") return `<label>Mode<select id="ratMode"><option value="simplify">Simplify ratio A:B</option><option value="missing">Find missing value (A:B = C:?)</option><option value="scale">Scale ratio</option></select></label><label>A<input id="ratA" type="number" value="12" step="any" /></label><label>B<input id="ratB" type="number" value="8" step="any" /></label><label>C (for missing/scale)</label><input id="ratC" type="number" value="6" step="any" />${outputArea}`;
  if (routeSlug === "water-intake-calculator") return `<label>Weight<input id="wiWeight" type="number" value="70" step="0.1" min="0" /></label><label>Unit<select id="wiUnit"><option value="kg">kg</option><option value="lbs">lbs</option></select></label><label>Activity level<select id="wiActivity"><option value="sedentary">Sedentary</option><option value="light" selected>Light (1-3 days/week)</option><option value="moderate">Moderate (3-5 days/week)</option><option value="active">Active (6-7 days/week)</option><option value="very-active">Very active (athlete)</option></select></label>${outputArea}`;
  if (routeSlug === "running-pace-calculator") return `<label>Mode<select id="rpMode"><option value="pace">Find pace (distance + time)</option><option value="time">Find time (distance + pace)</option><option value="distance">Find distance (pace + time)</option></select></label><label>Distance<input id="rpDist" type="number" value="10" step="any" min="0" /></label><label>Distance unit<select id="rpDistUnit"><option value="km">km</option><option value="mi">miles</option></select></label><label>Time (h:mm:ss)<input id="rpTime" type="text" value="0:50:00" placeholder="0:50:00" /></label><label>Pace (min/km or min/mi)<input id="rpPace" type="text" value="5:00" placeholder="5:00" /></label>${outputArea}`;
  if (routeSlug === "inflation-calculator") return `<label>Amount ($)<input id="infAmt" type="number" value="1000" step="0.01" min="0" /></label><label>Start year<input id="infStart" type="number" value="2000" min="1900" max="2030" /></label><label>End year<input id="infEnd" type="number" value="2024" min="1900" max="2030" /></label><label>Inflation rate (% / year)<input id="infRate" type="number" value="3" step="0.1" min="0" /></label>${outputArea}`;
  if (routeSlug === "love-calculator") return `<label>Your name<input id="loveName1" type="text" value="Alice" placeholder="Your name" /></label><label>Partner's name<input id="loveName2" type="text" value="Bob" placeholder="Partner's name" /></label>${outputArea}`;
  if (routeSlug === "net-worth-calculator") return `<label>Cash & savings ($)<input id="nwCash" type="number" value="10000" step="0.01" min="0" /></label><label>Investments ($)<input id="nwInv" type="number" value="25000" step="0.01" min="0" /></label><label>Real estate value ($)<input id="nwRe" type="number" value="200000" step="0.01" min="0" /></label><label>Vehicle value ($)<input id="nwVeh" type="number" value="15000" step="0.01" min="0" /></label><label>Other assets ($)<input id="nwOther" type="number" value="5000" step="0.01" min="0" /></label><label>Mortgage balance ($)<input id="nwMort" type="number" value="150000" step="0.01" min="0" /></label><label>Car loans ($)<input id="nwCarLoan" type="number" value="5000" step="0.01" min="0" /></label><label>Credit card debt ($)<input id="nwCc" type="number" value="2000" step="0.01" min="0" /></label><label>Student loans ($)<input id="nwStudent" type="number" value="10000" step="0.01" min="0" /></label><label>Other debts ($)<input id="nwDebt" type="number" value="0" step="0.01" min="0" /></label>${outputArea}`;
  if (routeSlug === "auto-loan-calculator" || routeSlug === "car-payment-calculator") return `<label>Vehicle price ($)<input id="autoPrice" type="number" value="32000" step="500" min="0" /></label><label>Down payment ($)<input id="autoDown" type="number" value="4000" step="100" min="0" /></label><label>Trade-in value ($)<input id="autoTrade" type="number" value="0" step="100" min="0" /></label><label>Sales tax (%)<input id="autoTax" type="number" value="7" step="0.1" min="0" /></label><label>Interest rate (APR %)<input id="autoRate" type="number" value="7.25" step="0.01" min="0" /></label><label>Loan term (months)<select id="autoTerm"><option value="36">36 months</option><option value="48">48 months</option><option value="60" selected>60 months</option><option value="72">72 months</option><option value="84">84 months</option></select></label>${outputArea}`;
  if (routeSlug === "investment-calculator") return `<label>Starting amount ($)<input id="invStart" type="number" value="10000" step="100" min="0" /></label><label>Monthly contribution ($)<input id="invMonthly" type="number" value="300" step="25" min="0" /></label><label>Annual return (%)<input id="invRate" type="number" value="7" step="0.1" /></label><label>Years<input id="invYears" type="number" value="20" min="1" max="80" /></label><label>Contribution timing<select id="invTiming"><option value="end" selected>End of month</option><option value="begin">Beginning of month</option></select></label>${outputArea}`;
  if (routeSlug === "calorie-calculator") return `<label>Sex<select id="calSex"><option value="female">Female</option><option value="male" selected>Male</option></select></label><label>Age<input id="calAge" type="number" value="30" min="10" max="100" /></label><label>Height (in)<input id="calHeight" type="number" value="70" step="0.5" min="36" /></label><label>Weight (lb)<input id="calWeight" type="number" value="180" step="0.5" min="50" /></label><label>Activity<select id="calActivity"><option value="1.2">Sedentary</option><option value="1.375">Light exercise</option><option value="1.55" selected>Moderate exercise</option><option value="1.725">Very active</option><option value="1.9">Athlete</option></select></label><label>Goal<select id="calGoal"><option value="-500">Lose weight</option><option value="0" selected>Maintain weight</option><option value="300">Gain lean weight</option></select></label>${outputArea}`;
  if (routeSlug === "final-grade-calculator") return `<label>Current grade (%)<input id="fgCurrent" type="number" value="86" step="0.1" min="0" max="100" /></label><label>Desired final grade (%)<input id="fgDesired" type="number" value="90" step="0.1" min="0" max="100" /></label><label>Final exam weight (%)<input id="fgWeight" type="number" value="25" step="0.1" min="0.1" max="100" /></label>${outputArea}`;
  if (routeSlug === "half-birthday-calculator") return `<label>Birthday<input id="hbDate" type="date" /></label><label>Year to check<input id="hbYear" type="number" value="${new Date().getFullYear()}" min="1900" max="2200" /></label>${outputArea}`;
  if (routeSlug === "twins-name-generator") return `<label>Pair style<select id="twinsStyle"><option value="modern" selected>Modern</option><option value="classic">Classic</option><option value="nature">Nature inspired</option><option value="short">Short names</option></select></label><label>Pair type<select id="twinsType"><option value="mixed" selected>Mixed pairs</option><option value="girls">Girl pairs</option><option value="boys">Boy pairs</option></select></label><label>How many pairs<input id="twinsCount" type="number" value="8" min="3" max="20" /></label>${outputArea}`;
    return `${textArea}${outputArea}`;
}

function setupCalculatorUpgradeControls(routeSlug, grid) {
  const number = (id,label,value=0) => `<label>${label}<input id="${id}" type="number" value="${value}" min="0" step="any"></label>`;
  let fields = "";
  if (routeSlug === "mortgage-calculator") fields = number("mortTax","Annual property tax ($)")+number("mortInsurance","Annual homeowners insurance ($)")+number("mortPmi","Monthly PMI ($)")+number("mortHoa","Monthly HOA ($)")+number("mortExtra","Extra monthly principal ($)");
  if (routeSlug === "investment-calculator") fields = number("invInflation","Annual inflation (%)",2.5)+number("invFee","Annual investment fee (%)");
  if (routeSlug === "gpa-calculator") fields = '<label class="wide-field">Grade points (JSON)<textarea id="gpaScale" rows="3">{"A+":4,"A":4,"A-":3.7,"B+":3.3,"B":3,"B-":2.7,"C+":2.3,"C":2,"C-":1.7,"D+":1.3,"D":1,"D-":0.7,"F":0}</textarea></label>';
  if (routeSlug === "grade-calculator") fields = number("gradeA","A threshold (%)",90)+number("gradeB","B threshold (%)",80)+number("gradeC","C threshold (%)",70)+number("gradeD","D threshold (%)",60);
  if (fields) { const details=document.createElement("details");details.className="calculator-advanced wide-field";details.innerHTML=`<summary>Additional options</summary><div class="tool-converter-grid">${fields}</div>`;grid.append(details); }
  if (routeSlug === "debt-payoff-calculator") {
    grid.innerHTML='<label class="wide-field">Debts: balance, APR %, minimum payment (one per line)<textarea id="debtList" rows="4">8000, 18.9, 200\n2000, 24, 75</textarea></label>'+number("debtBudget","Total monthly debt budget ($)",350)+'<label class="wide-field">Output<textarea id="utilityOutput" rows="7" readonly aria-label="Tool result"></textarea></label>';
  }
  if (routeSlug === "running-pace-calculator") {
    const presets=document.createElement("div");presets.className="quick-settings wide-field";
    for(const [label,km] of [["5K",5],["10K",10],["Half marathon",21.0975],["Marathon",42.195]]) { const button=document.createElement("button");button.type="button";button.textContent=label;button.addEventListener("click",()=>{document.getElementById("rpDist").value=km;document.getElementById("rpDistUnit").value="km";grid.dispatchEvent(new Event("input",{bubbles:true}));});presets.append(button); }grid.prepend(presets);
  }
}

function renderCalculatorDetails(result) {
  const form=$("#exactToolForm");form?.querySelector(".calculation-details")?.remove();
  if (!result.rows?.length) return;
  const details=document.createElement("details");details.className="calculation-details";details.innerHTML='<summary>View calculation schedule</summary><div class="schedule-scroll"><table><thead></thead><tbody></tbody></table></div>';
  const head=document.createElement("tr");result.headers.forEach(value=>{const th=document.createElement("th");th.scope="col";th.textContent=value;head.append(th);});details.querySelector("thead").append(head);
  result.rows.forEach(row=>{const tr=document.createElement("tr");row.forEach((value,i)=>{const td=document.createElement("td");td.textContent=typeof value==="number" ? value.toLocaleString("en-US",{maximumFractionDigits:i?2:3}) : value;tr.append(td);});details.querySelector("tbody").append(tr);});
  form.querySelector(".tool-status")?.before(details);
}

function calculatorNumber(id, label, min = -Infinity, max = Infinity, integer = false) {
  const raw = document.getElementById(id)?.value?.trim();
  const value = raw ? Number(raw) : NaN;
  if (!Number.isFinite(value) || value < min || value > max || (integer && !Number.isInteger(value))) {
    throw new Error(`${label}: enter a valid ${integer ? "whole " : ""}number${Number.isFinite(min) ? ` of at least ${min}` : ""}${Number.isFinite(max) ? ` and at most ${max}` : ""}.`);
  }
  return value;
}

async function runUtility(routeSlug) {
  const input = $("#utilityInput")?.value || "";
  if (routeSlug === "mortgage-calculator" && document.getElementById("mortExtra")) {
    const { mortgage } = await import("./calculator-upgrades.mjs");
    return mortgage({price:calculatorNumber("mortPrice","Home price",0),down:calculatorNumber("mortDown","Down payment",0),rate:calculatorNumber("mortRate","Rate",0,100),years:calculatorNumber("mortTerm","Years",1,100),tax:calculatorNumber("mortTax","Property tax",0),insurance:calculatorNumber("mortInsurance","Insurance",0),pmi:calculatorNumber("mortPmi","PMI",0),hoa:calculatorNumber("mortHoa","HOA",0),extra:calculatorNumber("mortExtra","Extra payment",0)});
  }
  if (routeSlug === "investment-calculator" && document.getElementById("invInflation")) {
    const { investment } = await import("./calculator-upgrades.mjs");
    return investment({start:calculatorNumber("invStart","Starting balance",0),monthly:calculatorNumber("invMonthly","Monthly contribution",0),rate:calculatorNumber("invRate","Rate",-99,100),years:calculatorNumber("invYears","Years",0,100),inflation:calculatorNumber("invInflation","Inflation",0,100),fee:calculatorNumber("invFee","Annual fee",0,10),timing:document.getElementById("invTiming")?.value});
  }
  if (routeSlug === "debt-payoff-calculator" && document.getElementById("debtList")) {
    const { debtComparison } = await import("./calculator-upgrades.mjs");
    const debts=document.getElementById("debtList").value.trim().split(/\n/).filter(line=>line.trim()).map(line=>{const parts=line.split(",").map(v=>v.trim());if(parts.length!==3||parts.some(v=>!v))throw new Error("Each debt needs balance, APR and minimum payment.");const [balance,rate,minimum]=parts.map(Number);return {balance,rate,minimum};});
    return debtComparison(debts,calculatorNumber("debtBudget","Monthly budget",0.01));
  }
  const extendedResult = runExtendedCalculator(routeSlug);
  if (extendedResult) return extendedResult;
  if (routeSlug === "word-counter") {
    const {countText}=await import('./text-count.mjs');const {words,characters,withoutSpaces}=countText(input);
    return { text: `Words: ${words}\nCharacters: ${characters}\nCharacters without spaces: ${withoutSpaces}`, status: "Count complete." };
  }
  if (routeSlug === "character-counter") return { text: `Characters: ${input.length}\nWithout spaces: ${input.replace(/\s/g, "").length}\nLines: ${input.split(/\r?\n/).length}`, status: "Count complete." };
  if (routeSlug === "case-converter") return { text: convertCase(input, $("#caseMode")?.value), download: { content: convertCase(input, $("#caseMode")?.value), name: "formatnest-case.txt" } };
  if (routeSlug === "remove-duplicate-lines") return removeDuplicateLines(input);
  if (["text-to-slug","find-and-replace","number-to-words","regex-tester","jwt-decoder"].includes(routeSlug)) return (await import("./text-tools.mjs")).runTextTool(routeSlug,input,$("#exactToolForm"));
  if (routeSlug === "lorem-ipsum-generator") return loremIpsumTool();
  if (routeSlug === "url-encoder-decoder") {
    const text = $("#urlMode")?.value === "decode" ? decodeURIComponent(input) : encodeURIComponent(input);
    return { text, download: { content: text, name: "formatnest-url.txt" } };
  }
  if (routeSlug === "uuid-generator") {
    const count = Math.min(100, Math.max(1, Number($("#uuidCount")?.value) || 1));
    const text = Array.from({ length: count }, () => crypto.randomUUID()).join("\n");
    return { text, download: { content: text, name: "formatnest-uuids.txt" } };
  }
  if (routeSlug === "password-generator") {
    const text = generatePassword(Number($("#passwordLength")?.value) || 18, $("#passwordSymbols")?.checked);
    return { text, download: { content: text, name: "formatnest-password.txt" } };
  }
  if (routeSlug === "hash-generator") {
    const algo = $("#hashAlgorithm")?.value || "SHA-256";
    if(!["SHA-256","SHA-384","SHA-512","SHA-1"].includes(algo))throw new Error('Choose a supported SHA algorithm.');
    const text = await digestText(input, algo);
    return { text, download: { content: text, name: "formatnest-hash.txt" } };
  }
  if(routeSlug === "json-diff"){const {jsonDiff}=await import("./json-diff.mjs"),changes=jsonDiff(input,$("#jsonRight").value);const text=JSON.stringify(changes,null,2);return {text,status:`${changes.length} structural changes. Object key order is ignored.`,download:{content:text,name:'json-differences.json',type:'application/json'}};}
  if (routeSlug === "roman-numeral-converter") return romanNumeralTool(input);
  if (routeSlug === "binary-hex-decimal-converter") return numberBaseTool(input);
  if (routeSlug === "color-picker") {
    const hex = ($("#colorPick")?.value || input || "#14b8a6").trim();
    const rgb = hexToRgb(hex);
    return { text: `${hex.toUpperCase()}\nRGB: ${rgb.r}, ${rgb.g}, ${rgb.b}\nCSS: rgb(${rgb.r} ${rgb.g} ${rgb.b})` };
  }
  if (routeSlug === "json-formatter-validator") {
    const {formatJsonText}=await import("./json-text.mjs");
    const text = formatJsonText(input);
    return { text, download: { content: text, name: "formatnest.json", type: "application/json" }, status: "Valid JSON." };
  }
  if(routeSlug === "javascript-minifier"){const {runTextWorker}=await import("./text-worker-client.mjs");const text=await runTextWorker('javascript',[input],{timeout:5000});return {text,download:{content:text,name:'formatnest.min.js',type:'text/javascript'},status:'Safely compacted with matching parsed structure. No variable mangling.'};}
  if(["html-minifier","css-minifier","html-formatter","css-formatter","javascript-formatter"].includes(routeSlug)){const {runTextWorker}=await import('/text-worker-client.mjs');const text=await runTextWorker('code',[routeSlug,input],{timeout:15000});return formatCodeResult(text,routeSlug.startsWith('html')?'formatnest.html':routeSlug.startsWith('css')?'formatnest.css':'formatnest.js',routeSlug.startsWith('html')?'text/html':routeSlug.startsWith('css')?'text/css':'text/javascript');}
  if (routeSlug === "yaml-to-json") {
    const text = JSON.stringify(simpleYamlToJson(input), null, 2);
    return { text, download: { content: text, name: "formatnest.json", type: "application/json" } };
  }
  if (routeSlug === "json-to-yaml") {
    const text = jsonToYaml(JSON.parse(input));
    return { text, download: { content: text, name: "formatnest.yaml" } };
  }
  if (routeSlug === "text-to-pdf") {
    const blob = textToPdfBlob(input || "Wattcrunch PDF");
    return { text: "PDF generated from text.", download: { content: await blob.arrayBuffer(), name: "formatnest-text.pdf", type: "application/pdf" } };
  }
  if (routeSlug === "base64-to-image") return base64ToImage(input, $("#base64ImageFormat")?.value || "png");
  if (routeSlug === "invoice-generator") {
    const html = invoiceHtml();
    return { text: "Invoice generated as printable HTML.", download: { content: html, name: "formatnest-invoice.html", type: "text/html" } };
  }
  if (routeSlug === "csv-formatter") {
    const {formatCsv}=await import('/csv-operations.mjs');
    const text = formatCsv(input);
    return { text, download: { content: text, name: "formatnest.csv", type: "text/csv" } };
  }
  if (routeSlug === "csv-splitter") {const {splitCsv}=await import('/csv-operations.mjs');return splitCsv(input,Number($("#csvRows")?.value));}
  if (routeSlug === "json-to-excel") {
    const {rowsFromRecords}=await import('/csv-data.mjs'),{spreadsheetBlob}=await import('/tabular-export.mjs');
    const blob=await spreadsheetBlob(rowsFromRecords(JSON.parse(input)));
    return { text: "XLSX workbook generated. Text is stored as text, not executable formulas.", download: { content: await blob.arrayBuffer(), name: "formatnest-json.xlsx", type: blob.type } };
  }
  if (routeSlug === "excel-to-json") return excelToJsonUtility();
  if (routeSlug === "timestamp-converter" || routeSlug === "unix-time-converter") return convertTimestamp(input);
  if (routeSlug === "date-difference-calculator") return dateDifferenceTool();
  if (routeSlug === "countdown-timer") return countdownTimerTool();
  if (routeSlug === "working-days-calculator") return workingDaysTool();
  if (routeSlug === "ip-address-lookup") return lookupIp(input.trim());
  if (routeSlug === "dns-lookup") return lookupDns(input.trim(), $("#dnsType")?.value || "A");
  if (routeSlug === "whois-lookup") return lookupWhois(input.trim());
  if (routeSlug === "flip-a-coin") {
    const side = randomChoice(["Heads", "Tails"]);
    return simpleResult(side, "Coin flipped.", { type: "coin", title: "Coin flip", value: side, meta: "Heads or tails" });
  }
  if (routeSlug === "dice-roller") return rollDiceUtility();
  if (routeSlug === "random-number-generator") return randomNumberUtility();
  if (routeSlug === "random-name-picker") {
    const picked = randomChoice(lines(input));
    return simpleResult(picked, "Name picked.", { type: "text", title: "Winner", value: picked, meta: "Random name picker" });
  }
  if (routeSlug === "spin-the-wheel") {
    const picked = randomChoice(lines(input));
    return simpleResult(`Wheel landed on: ${picked}`, "Wheel spun.", { type: "wheel", title: "Wheel result", value: picked, meta: `${lines(input).length} choices` });
  }
  if (routeSlug === "yes-or-no-generator") {
    const answer = randomChoice(["Yes", "No", "Maybe", "Ask again", "Absolutely", "Not today"]);
    return simpleResult(answer, "Decision generated.", { type: "text", title: "Decision", value: answer, meta: "Yes or no generator" });
  }
  if (routeSlug === "rock-paper-scissors") return rockPaperScissors();
  if (routeSlug === "truth-or-dare-generator") return truthOrDare();
  if (routeSlug === "would-you-rather-generator") {
    const question = randomChoice(wouldYouRatherQuestions);
    return simpleResult(question, "Question generated.", { type: "text", title: "Would you rather", value: question, meta: "Conversation starter" });
  }
  if (routeSlug === "random-country-generator") return countryResult(randomChoice(countries));
  if (routeSlug === "country-flag-generator") return countryResult(countries.find((item) => item.code === $("#countrySelect")?.value) || countries[0]);
  if (routeSlug === "guess-the-flag") return guessFlag();
  if (routeSlug === "country-capital-quiz") return capitalQuiz();
  if (routeSlug === "random-city-generator") {
    const city = randomChoice(randomCities);
    return simpleResult(city, "City generated.", { type: "text", title: "Random city", value: city, meta: "City idea" });
  }
  if (routeSlug === "fancy-text-generator") return fancyText(input || "Wattcrunch");
  if (routeSlug === "emoji-translator") return emojiTranslate(input || "I love using online tools");
  if (routeSlug === "meme-text-generator") return memeTextGenerator();
  if (routeSlug === "random-username-generator") return randomUsername();
  if (routeSlug === "random-bio-generator") return randomBio();
  if (routeSlug === "caption-generator") return captionGenerator();
  if (routeSlug === "random-team-generator") return randomTeams(input, Number($("#teamCount")?.value) || 2);
  if (routeSlug === "random-letter-generator") {
    const letter = randomChoice("ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""));
    return simpleResult(letter, "Letter generated.", { type: "text", title: "Random letter", value: letter, meta: "A to Z" });
  }
  if (routeSlug === "random-word-generator") {
    const word = randomChoice(randomWords);
    return simpleResult(word, "Word generated.", { type: "text", title: "Random word", value: word, meta: "Writing prompt" });
  }
  if (routeSlug === "random-color-generator") return randomColor();
  if (routeSlug === "random-date-generator") return randomDate();
  if (routeSlug === "hex-rgb-converter") return hexRgbTool(input);
  if (routeSlug === "palette-generator") return paletteGeneratorTool();
  if (routeSlug === "gradient-generator") return gradientGeneratorTool();
  if (routeSlug === "contrast-checker") return contrastCheckerTool();
  if (routeSlug === "bmi-calculator") return bmiTool();
  if (routeSlug === "bmr-calculator") return bmrTool();
  if (routeSlug === "tdee-calculator") return tdeeTool();
  if (routeSlug === "calorie-macro-calculator") return macroTool();
  if (routeSlug === "body-fat-estimator") return bodyFatTool();
  if (routeSlug === "ideal-weight-calculator") return idealWeightTool();
  if (routeSlug === "pregnancy-due-date-calculator") return pregnancyDueDateTool();
  if (routeSlug === "ovulation-calculator") return ovulationTool();
  if (routeSlug === "passphrase-generator") return passphraseGenerator();
  if (routeSlug === "lottery-number-generator") return lotteryNumbers();
  if (routeSlug === "bingo-number-generator") return bingoNumber();
  if (routeSlug === "playing-card-picker") return playingCard();
  if (routeSlug === "shuffle-list") return shuffleList(input);


  if (routeSlug === "percentage-change-calculator") {
    const orig = parseFloat(document.getElementById("pctOriginal")?.value) || 0;
    const nv = parseFloat(document.getElementById("pctNew")?.value) || 0;
    if (!orig) throw new Error("Original value cannot be zero.");
    const change = ((nv - orig) / Math.abs(orig)) * 100;
    const diff = nv - orig;
    const dir = change >= 0 ? "increase" : "decrease";
    return { text: "Change: " + (change >= 0 ? "+" : "") + change.toFixed(4) + "%\nDirection: " + dir + "\nAbsolute difference: " + (diff >= 0 ? "+" : "") + diff.toFixed(4) + "\nOriginal: " + orig + " → New: " + nv, status: "Percentage change calculated." };
  }
  if (routeSlug === "aspect-ratio-calculator") {
    const w = parseInt(document.getElementById("arWidth")?.value) || 1920;
    const h = parseInt(document.getElementById("arHeight")?.value) || 1080;
    const mode = document.getElementById("arMode")?.value || "ratio";
    function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
    const g = gcd(w, h);
    const ratioW = w / g, ratioH = h / g;
    if (mode === "ratio") {
      return { text: "Aspect ratio: " + ratioW + ":" + ratioH + "\nDecimal ratio: " + (w/h).toFixed(4) + "\nInput: " + w + " x " + h, status: "Ratio calculated." };
    }
    if (mode === "height") {
      const tw = parseInt(document.getElementById("arTargetW")?.value) || 1280;
      const th = Math.round(tw * h / w);
      return { text: "New height: " + th + "px\nFor width: " + tw + "px\nRatio: " + ratioW + ":" + ratioH, status: "Height calculated." };
    }
    if (mode === "width") {
      const th = parseInt(document.getElementById("arTargetH")?.value) || 720;
      const tw = Math.round(th * w / h);
      return { text: "New width: " + tw + "px\nFor height: " + th + "px\nRatio: " + ratioW + ":" + ratioH, status: "Width calculated." };
    }
  }
  if (routeSlug === "salary-calculator") {
    const amount = parseFloat(document.getElementById("salAmount")?.value) || 0;
    const per = document.getElementById("salPer")?.value || "year";
    const hoursPerWeek = parseFloat(document.getElementById("salHours")?.value) || 40;
    const daysPerWeek = parseFloat(document.getElementById("salDays")?.value) || 5;
    const annualFactor = { hour: hoursPerWeek * 52, day: daysPerWeek * 52, week: 52, biweek: 26, month: 12, year: 1 };
    const annual = amount * (annualFactor[per] || 1);
    const monthly = annual / 12;
    const biweekly = annual / 26;
    const weekly = annual / 52;
    const daily = annual / (daysPerWeek * 52);
    const hourly = annual / (hoursPerWeek * 52);
    const fmt = v => "$" + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return { text: "Annual: " + fmt(annual) + "\nMonthly: " + fmt(monthly) + "\nBi-weekly: " + fmt(biweekly) + "\nWeekly: " + fmt(weekly) + "\nDaily: " + fmt(daily) + "\nHourly: " + fmt(hourly), status: "Salary calculated." };
  }
  if (routeSlug === "standard-deviation-calculator") {
    const raw = document.getElementById("sdNumbers")?.value || "";
    const tokens = raw.split(/[\s,;]+/).filter(Boolean);
    const nums = tokens.map(Number);
    if (!tokens.length || nums.some(n => !Number.isFinite(n))) throw new Error("Use only numbers separated by commas, spaces, or new lines.");
    if (nums.length < 2) throw new Error("Enter at least 2 numbers.");
    const n = nums.length;
    const mean = nums.reduce((a, b) => a + b, 0) / n;
    const isSample = document.getElementById("sdType")?.value === "sample";
    const variance = nums.reduce((a, b) => a + (b - mean) ** 2, 0) / (isSample ? n - 1 : n);
    const sd = Math.sqrt(variance);
    const sorted = [...nums].sort((a, b) => a - b);
    const min = sorted[0], max = sorted[n - 1];
    const sum = nums.reduce((a, b) => a + b, 0);
    return { text: "Count: " + n + "\nSum: " + sum.toFixed(4) + "\nMean: " + mean.toFixed(4) + "\nStd dev (" + (isSample ? "sample" : "population") + "): " + sd.toFixed(4) + "\nVariance: " + variance.toFixed(4) + "\nMin: " + min + "\nMax: " + max, status: "Statistics calculated." };
  }
  if (routeSlug === "roi-calculator") {
    const init = parseFloat(document.getElementById("roiInit")?.value) || 0;
    const fin = parseFloat(document.getElementById("roiFinal")?.value) || 0;
    const years = parseFloat(document.getElementById("roiYears")?.value) || 0;
    if (!init) throw new Error("Initial investment cannot be zero.");
    const roi = ((fin - init) / init) * 100;
    const profit = fin - init;
    const annualized = years > 0 ? (Math.pow(fin / init, 1 / years) - 1) * 100 : 0;
    const fmt = v => "$" + Math.abs(v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return { text: "ROI: " + roi.toFixed(2) + "%\nProfit/Loss: " + (profit >= 0 ? "+" : "-") + fmt(profit) + "\nAnnualized return: " + annualized.toFixed(2) + "% per year\nInitial: " + fmt(init) + " → Final: " + fmt(fin), status: "ROI calculated." };
  }
  if (routeSlug === "days-until-calculator") {
    const dateVal = document.getElementById("daysUntilDate")?.value;
    if (!dateVal) throw new Error("Pick a target date.");
    const name = document.getElementById("daysUntilName")?.value?.trim();
    const target = new Date(dateVal + "T00:00:00");
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const diff = Math.round((target - today) / 86400000);
    const label = name ? name : "target date";
    const abs = Math.abs(diff);
    const dir = diff > 0 ? "days until " + label : diff < 0 ? "days since " + label : "Today is " + label + "!";
    const weeks = Math.floor(abs / 7), days = abs % 7;
    return { text: (diff === 0 ? "Today is " + label + "!" : abs + " " + dir) + "\n" + weeks + " weeks and " + days + " days\nDate: " + target.toDateString(), status: "Days calculated." };
  }
  if (routeSlug === "text-repeater") {
    const text = document.getElementById("repeatText")?.value || "";
    const count = Math.min(1000, Math.max(1, parseInt(document.getElementById("repeatCount")?.value) || 5));
    const preset = document.getElementById("repeatSepPreset")?.value;
    const sep = preset !== undefined ? preset : (document.getElementById("repeatSep")?.value ?? " ");
    const result = Array(count).fill(text).join(sep);
    return { text: result, download: { content: result, name: "formatnest-repeated.txt" }, status: "Text repeated " + count + " times." };
  }
  if (routeSlug === "calorie-deficit-calculator") {
    const weight = parseFloat(document.getElementById("cdWeight")?.value) || 80;
    const goal = parseFloat(document.getElementById("cdGoal")?.value) || 72;
    const rate = parseFloat(document.getElementById("cdRate")?.value) || 0.5;
    const tdee = parseFloat(document.getElementById("cdTdee")?.value) || 2000;
    const weeklyCalDeficit = rate * 7700;
    const dailyDeficit = weeklyCalDeficit / 7;
    const targetCalories = Math.max(1200, tdee - dailyDeficit);
    const toLoose = Math.abs(weight - goal);
    const weeksToGoal = toLoose / rate;
    const daysToGoal = Math.round(weeksToGoal * 7);
    const goalDate = new Date(); goalDate.setDate(goalDate.getDate() + daysToGoal);
    const direction = weight > goal ? "deficit" : "surplus";
    return { text: "Daily calorie " + direction + ": " + dailyDeficit.toFixed(0) + " kcal/day\nTarget daily intake: " + targetCalories.toFixed(0) + " kcal\nTime to reach goal: " + weeksToGoal.toFixed(1) + " weeks (" + daysToGoal + " days)\nEstimated goal date: " + goalDate.toDateString() + "\nTotal to lose: " + toLoose.toFixed(1) + " kg", status: "Calorie plan calculated." };
  }
  if (routeSlug === "retirement-calculator") {
    const currentAge = calculatorNumber("retAge", "Current age", 18, 80, true);
    const retireAge = calculatorNumber("retRetireAge", "Retirement age", 40, 90, true);
    const currentSavings = calculatorNumber("retSavings", "Current savings", 0, 1e12);
    const monthly = calculatorNumber("retMonthly", "Monthly contribution", 0, 1e9);
    const annualRate = calculatorNumber("retRate", "Annual return", -100, 100) / 100;
    const years = retireAge - currentAge;
    if (years <= 0) throw new Error("Retirement age must be greater than current age.");
    const n = years * 12;
    const monthlyRate = annualRate / 12;
    const growthFactor = Math.pow(1 + monthlyRate, n);
    const futureCurrentSavings = currentSavings * growthFactor;
    const futureContributions = monthlyRate ? monthly * (growthFactor - 1) / monthlyRate : monthly * n;
    const total = futureCurrentSavings + futureContributions;
    const totalContributed = currentSavings + monthly * n;
    const growth = total - totalContributed;
    if (![growthFactor, futureCurrentSavings, futureContributions, total, totalContributed, growth].every(Number.isFinite)) {
      throw new Error("These values produce a result outside the calculator's supported range. Try smaller amounts or a lower return rate.");
    }
    const fmt = v => "$" + v.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return { text: "Projected savings at " + retireAge + ": " + fmt(total) + "\nTotal contributed: " + fmt(totalContributed) + "\nEstimated investment growth / loss: " + fmt(growth) + "\nYears to retirement: " + years + "\nAssumes a constant nominal annual return compounded monthly and contributions at each month-end. Excludes inflation, taxes, fees, and other income.", status: "Retirement projection calculated." };
  }
  if (routeSlug === "discount-calculator") {
    const orig = parseFloat(document.getElementById("discOriginal")?.value) || 0;
    const pct = parseFloat(document.getElementById("discPct")?.value) || 0;
    const savings = orig * pct / 100;
    const final = orig - savings;
    const fmt = v => "$" + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return { text: "Sale price: " + fmt(final) + "\nYou save: " + fmt(savings) + " (" + pct + "% off)\nOriginal price: " + fmt(orig), status: "Discount calculated." };
  }
  if (routeSlug === "average-calculator") {
    const raw = document.getElementById("avgNumbers")?.value || "";
    const tokens = raw.split(/[\s,;]+/).filter(Boolean);
    const nums = tokens.map(Number);
    if (tokens.some(n => !Number.isFinite(n))) throw new Error("Use only numbers separated by commas, spaces, or new lines.");
    if (!nums.length) throw new Error("Enter at least one number.");
    const n = nums.length;
    const sum = nums.reduce((a, b) => a + b, 0);
    const mean = sum / n;
    const sorted = [...nums].sort((a, b) => a - b);
    const mid = Math.floor(n / 2);
    const median = n % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    const freq = {};
    nums.forEach(x => { freq[x] = (freq[x] || 0) + 1; });
    const maxFreq = Math.max(...Object.values(freq));
    const mode = Object.keys(freq).filter(k => freq[k] === maxFreq).join(", ");
    return { text: "Count: " + n + "\nSum: " + sum + "\nMean (average): " + mean.toFixed(4) + "\nMedian: " + median + "\nMode: " + mode + "\nMin: " + sorted[0] + "\nMax: " + sorted[n-1] + "\nRange: " + (sorted[n-1] - sorted[0]), status: "Statistics calculated." };
  }
  if (routeSlug === "px-to-rem-converter") {
    const val = parseFloat(document.getElementById("pxValue")?.value) || 16;
    const base = parseFloat(document.getElementById("pxBase")?.value) || 16;
    const mode = document.getElementById("pxMode")?.value || "px-to-rem";
    if (mode === "px-to-rem") {
      const rem = val / base;
      return { text: val + "px = " + rem.toFixed(4) + "rem\nBase: " + base + "px\n\nCSS: font-size: " + rem.toFixed(4) + "rem;\nCSS: width: " + rem.toFixed(4) + "rem;", status: "Converted to rem." };
    } else {
      const px = val * base;
      return { text: val + "rem = " + px.toFixed(2) + "px\nBase: " + base + "px\n\nCSS equivalent: " + px.toFixed(2) + "px", status: "Converted to px." };
    }
  }
  if (routeSlug === "fraction-calculator") {
    const n1 = calculatorNumber("fn1", "First numerator", -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, true);
    const d1 = calculatorNumber("fd1", "First denominator", -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, true);
    const n2 = calculatorNumber("fn2", "Second numerator", -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, true);
    const d2 = calculatorNumber("fd2", "Second denominator", -Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, true);
    const op = document.getElementById("fop")?.value || "+";
    if (d1 === 0 || d2 === 0) throw new Error("Denominator cannot be zero.");
    let rn, rd;
    if (op === "+") { rn = n1*d2 + n2*d1; rd = d1*d2; }
    else if (op === "-") { rn = n1*d2 - n2*d1; rd = d1*d2; }
    else if (op === "*") { rn = n1*n2; rd = d1*d2; }
    else { if (n2 === 0) throw new Error("Cannot divide by zero fraction."); rn = n1*d2; rd = d1*n2; }
    function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){let t=b;b=a%b;a=t;}return a||1;}
    const g = gcd(rn, rd);
    let sn = rn/g, sd = rd/g;
    if (sd < 0) { sn = -sn; sd = -sd; }
    const whole = Math.trunc(sn/sd);
    const rem = Math.abs(sn % sd);
    const decimal = (sn/sd).toFixed(6).replace(/\.?0+$/, "");
    const mixed = rem === 0 ? String(whole) : (whole !== 0 ? whole + " " + rem + "/" + sd : (sn < 0 ? "-" : "") + rem + "/" + sd);
    const frac = sn + "/" + sd;
    return { text: n1+"/"+d1+" "+op+" "+n2+"/"+d2+" =\n\nFraction: "+frac+"\nMixed number: "+mixed+"\nDecimal: "+decimal, status: "Fraction calculated." };
  }
  if (routeSlug === "sales-tax-calculator") {
    const mode = document.getElementById("stMode")?.value || "add";
    const amount = parseFloat(document.getElementById("stPrice")?.value) || 0;
    const rate = parseFloat(document.getElementById("stRate")?.value) || 0;
    if (mode === "remove") {
      const pre = amount / (1 + rate/100);
      const tax = amount - pre;
      return { text: "Tax-inclusive total: $"+amount.toFixed(2)+"\nPre-tax price: $"+pre.toFixed(2)+"\nSales tax ("+rate+"%): $"+tax.toFixed(2), status: "Pre-tax price calculated." };
    }
    const tax = amount * rate / 100;
    const total = amount + tax;
    return { text: "Pre-tax price: $"+amount.toFixed(2)+"\nSales tax ("+rate+"%): $"+tax.toFixed(2)+"\nTotal price: $"+total.toFixed(2), status: "Tax calculated." };
  }
  if (routeSlug === "paycheck-calculator") {
    const gross = parseFloat(document.getElementById("pcGross")?.value) || 0;
    const period = document.getElementById("pcPeriod")?.value || "biweekly";
    const fedPct = parseFloat(document.getElementById("pcFed")?.value) || 0;
    const statePct = parseFloat(document.getElementById("pcState")?.value) || 0;
    const other = parseFloat(document.getElementById("pcOther")?.value) || 0;
    const periodMap = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12, annual: 1 };
    const perYear = gross * (periodMap[period] || 26);
    const fedTax = gross * fedPct / 100;
    const stateTax = gross * statePct / 100;
    const fica = gross * 0.0765;
    const net = gross - fedTax - stateTax - fica - other;
    return { text: "Gross pay: $"+gross.toFixed(2)+"\nFederal tax ("+fedPct+"%): -$"+fedTax.toFixed(2)+"\nState tax ("+statePct+"%): -$"+stateTax.toFixed(2)+"\nFICA (7.65%): -$"+fica.toFixed(2)+"\nOther deductions: -$"+other.toFixed(2)+"\n--------------\nNet take-home: $"+net.toFixed(2)+"\n\nAnnual gross: $"+perYear.toLocaleString("en-US"), status: "Paycheck calculated." };
  }
  if (routeSlug === "time-calculator") {
    const h1 = parseInt(document.getElementById("tcH1")?.value) || 0;
    const m1 = parseInt(document.getElementById("tcM1")?.value) || 0;
    const s1 = parseInt(document.getElementById("tcS1")?.value) || 0;
    const h2 = parseInt(document.getElementById("tcH2")?.value) || 0;
    const m2 = parseInt(document.getElementById("tcM2")?.value) || 0;
    const s2 = parseInt(document.getElementById("tcS2")?.value) || 0;
    const op = document.getElementById("tcOp")?.value || "+";
    const t1 = h1*3600 + m1*60 + s1;
    const t2 = h2*3600 + m2*60 + s2;
    let total = op === "+" ? t1 + t2 : t1 - t2;
    const neg = total < 0;
    if (neg) total = -total;
    const rh = Math.floor(total/3600);
    const rm = Math.floor((total%3600)/60);
    const rs = total%60;
    const fmt = (neg ? "-" : "") + rh+"h "+rm+"m "+rs+"s";
    const fmtHMS = (neg ? "-" : "") + String(rh).padStart(2,"0")+":"+String(rm).padStart(2,"0")+":"+String(rs).padStart(2,"0");
    return { text: h1+"h "+m1+"m "+s1+"s "+op+" "+h2+"h "+m2+"m "+s2+"s =\n\n"+fmt+"\n"+fmtHMS+"\n\nTotal seconds: "+(neg?"-":"")+total, status: "Time calculated." };
  }
  if (routeSlug === "quadratic-solver") {
    const a = parseFloat(document.getElementById("qaA")?.value);
    const b = parseFloat(document.getElementById("qaB")?.value);
    const c = parseFloat(document.getElementById("qaC")?.value);
    if (!a) throw new Error("Coefficient 'a' cannot be zero (not a quadratic equation).");
    const disc = b*b - 4*a*c;
    const eq = a+"x² + ("+b+")x + ("+c+") = 0";
    if (disc > 0) {
      const x1 = (-b + Math.sqrt(disc))/(2*a);
      const x2 = (-b - Math.sqrt(disc))/(2*a);
      return { text: eq+"\nDiscriminant: "+disc+" (two real roots)\n\nx1 = "+x1.toFixed(6)+"\nx2 = "+x2.toFixed(6)+"\n\nVertex: ("+(-b/(2*a)).toFixed(4)+", "+(c - b*b/(4*a)).toFixed(4)+")", status: "Solved - two real roots." };
    } else if (disc === 0) {
      const x = -b/(2*a);
      return { text: eq+"\nDiscriminant: 0 (one repeated root)\n\nx = "+x.toFixed(6), status: "Solved - one root." };
    } else {
      const re = (-b/(2*a)).toFixed(6);
      const im = (Math.sqrt(-disc)/(2*a)).toFixed(6);
      return { text: eq+"\nDiscriminant: "+disc+" (complex roots)\n\nx1 = "+re+" + "+im+"i\nx2 = "+re+" - "+im+"i", status: "Solved - complex roots." };
    }
  }
  if (routeSlug === "triangle-calculator") {
    const mode = document.getElementById("triMode")?.value || "sss";
    const aV = parseFloat(document.getElementById("triA")?.value);
    const bV = parseFloat(document.getElementById("triB")?.value);
    const cV = parseFloat(document.getElementById("triC")?.value);
    const toRad = d => d * Math.PI / 180;
    const toDeg = r => r * 180 / Math.PI;
    let a, b, c, A, B, C;
    if (mode === "sss") {
      a = aV; b = bV; c = cV;
      if (a<=0||b<=0||c<=0) throw new Error("All sides must be positive.");
      if (a+b<=c||a+c<=b||b+c<=a) throw new Error("Invalid triangle: triangle inequality violated.");
      A = toDeg(Math.acos((b*b+c*c-a*a)/(2*b*c)));
      B = toDeg(Math.acos((a*a+c*c-b*b)/(2*a*c)));
      C = 180 - A - B;
    } else if (mode === "sas") {
      a = aV; b = bV; C = cV;
      if (a<=0||b<=0||C<=0||C>=180) throw new Error("Sides must be positive and angle 0-180°.");
      c = Math.sqrt(a*a+b*b-2*a*b*Math.cos(toRad(C)));
      A = toDeg(Math.asin(a*Math.sin(toRad(C))/c));
      B = 180 - A - C;
    } else {
      A = aV; b = bV; B = cV;
      if (A<=0||B<=0||A+B>=180) throw new Error("Angles must be positive and sum < 180°.");
      C = 180 - A - B;
      a = b * Math.sin(toRad(A)) / Math.sin(toRad(B));
      c = b * Math.sin(toRad(C)) / Math.sin(toRad(B));
    }
    const s = (a+b+c)/2;
    const area = Math.sqrt(s*(s-a)*(s-b)*(s-c));
    return { text: "Sides:\n  a = "+a.toFixed(4)+"\n  b = "+b.toFixed(4)+"\n  c = "+c.toFixed(4)+"\n\nAngles:\n  A = "+A.toFixed(4)+"°\n  B = "+B.toFixed(4)+"°\n  C = "+C.toFixed(4)+"°\n\nPerimeter: "+(a+b+c).toFixed(4)+"\nArea: "+area.toFixed(4), status: "Triangle solved." };
  }
  if (routeSlug === "ratio-calculator") {
    const mode = document.getElementById("ratMode")?.value || "simplify";
    const a = parseFloat(document.getElementById("ratA")?.value);
    const b = parseFloat(document.getElementById("ratB")?.value);
    const c = parseFloat(document.getElementById("ratC")?.value);
    function gcd2(x,y){x=Math.abs(x);y=Math.abs(y);while(y){let t=y;y=x%y;x=t;}return x||1;}
    if (mode === "simplify") {
      if (!a && !b) throw new Error("Both values cannot be zero.");
      const g = gcd2(a,b);
      return { text: "Original ratio: "+a+":"+b+"\nSimplified: "+(a/g)+":"+(b/g)+"\nDecimal: 1:"+(b/a).toFixed(4)+"\nPercentage: "+(a/(a+b)*100).toFixed(2)+"% to "+(b/(a+b)*100).toFixed(2)+"%", status: "Ratio simplified." };
    } else if (mode === "missing") {
      if (!a) throw new Error("A cannot be zero.");
      const d = (c * b) / a;
      return { text: a+":"+b+" = "+c+":?\n\nMissing value = "+d.toFixed(4), status: "Missing value found." };
    } else {
      const factor = c || 1;
      return { text: "Original ratio: "+a+":"+b+"\nScaled by "+factor+": "+(a*factor)+":"+(b*factor), status: "Ratio scaled." };
    }
  }
  if (routeSlug === "water-intake-calculator") {
    let weight = parseFloat(document.getElementById("wiWeight")?.value) || 70;
    const unit = document.getElementById("wiUnit")?.value || "kg";
    const activity = document.getElementById("wiActivity")?.value || "light";
    if (unit === "lbs") weight = weight * 0.453592;
    const activityMult = { sedentary: 1.0, light: 1.1, moderate: 1.2, active: 1.3, "very-active": 1.5 };
    const adjusted = weight * 35 * (activityMult[activity] || 1.1);
    const liters = adjusted / 1000;
    const oz = adjusted / 29.574;
    const cups = oz / 8;
    const glasses = Math.round(liters / 0.25);
    return { text: "Daily water intake recommendation:\n\n"+liters.toFixed(2)+" liters\n"+oz.toFixed(0)+" fl oz\n"+cups.toFixed(1)+" cups\n~"+glasses+" glasses (250ml each)\n\nBased on: "+weight.toFixed(1)+"kg, "+activity.replace("-"," ")+" activity", status: "Water intake calculated." };
  }
  if (routeSlug === "running-pace-calculator") {
    const mode = document.getElementById("rpMode")?.value || "pace";
    const dist = parseFloat(document.getElementById("rpDist")?.value) || 0;
    const distUnit = document.getElementById("rpDistUnit")?.value || "km";
    const timeStr = document.getElementById("rpTime")?.value || "0:50:00";
    const paceStr = document.getElementById("rpPace")?.value || "5:00";
    function parseTime(s) {
      const parts = String(s).split(":").map(Number);
      if (parts.length === 3) return parts[0]*3600 + parts[1]*60 + parts[2];
      if (parts.length === 2) return parts[0]*60 + parts[1];
      return parseFloat(s)*60;
    }
    function fmtSecs(s) {
      s=Math.round(s);const h=Math.floor(s/3600), m=Math.floor((s%3600)/60), sec=s%60;
      return h>0 ? h+":"+String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0") : m+":"+String(sec).padStart(2,"0");
    }
    const totalSecs = parseTime(timeStr);
    const paceSecs = parseTime(paceStr);
    const splits=(distance,pace)=>{const rows=[];for(let i=1;i<=Math.min(Math.floor(distance),1000);i++)rows.push([i,fmtSecs(i*pace)]);if(distance%1)rows.push([distance,fmtSecs(distance*pace)]);return {headers:[`Distance (${distUnit})`,"Cumulative time"],rows};};
    if (!Number.isFinite(totalSecs) || !Number.isFinite(paceSecs) || totalSecs < 0 || paceSecs <= 0) throw new Error("Enter time and pace as valid positive values, such as 0:50:00 and 5:00.");
    if (mode === "pace") {
      if (dist<=0 || totalSecs<=0) throw new Error("Distance and time must be greater than 0.");
      const pacePerUnit = totalSecs / dist;
      const speed = dist / (totalSecs/3600);
      return { text: "Pace: "+fmtSecs(pacePerUnit)+" per "+distUnit+"\nSpeed: "+speed.toFixed(2)+" "+distUnit+"/hr\nTotal time: "+fmtSecs(totalSecs)+"\nDistance: "+dist+" "+distUnit, ...splits(dist,pacePerUnit), status: "Pace calculated." };
    } else if (mode === "time") {
      if (dist<=0||paceSecs<=0) throw new Error("Distance and pace must be greater than 0.");
      const total = dist * paceSecs;
      return { text: "Total time: "+fmtSecs(total)+"\nPace: "+fmtSecs(paceSecs)+" per "+distUnit+"\nDistance: "+dist+" "+distUnit,...splits(dist,paceSecs), status: "Time calculated." };
    } else {
      if (totalSecs<=0||paceSecs<=0) throw new Error("Time and pace must be greater than 0.");
      const d = totalSecs / paceSecs;
      return { text: "Distance: "+d.toFixed(4)+" "+distUnit+"\nTotal time: "+fmtSecs(totalSecs)+"\nPace: "+fmtSecs(paceSecs)+" per "+distUnit,...splits(d,paceSecs), status: "Distance calculated." };
    }
  }
  if (routeSlug === "inflation-calculator") {
    const amt = parseFloat(document.getElementById("infAmt")?.value) || 0;
    const start = parseInt(document.getElementById("infStart")?.value) || 2000;
    const end = parseInt(document.getElementById("infEnd")?.value) || 2024;
    const rateRaw = parseFloat(document.getElementById("infRate")?.value);
    const rate = Number.isFinite(rateRaw) ? rateRaw : 3;
    const years = end - start;
    if (years === 0) throw new Error("Start and end year must be different.");
    if (rate <= -100) throw new Error("Inflation rate must be greater than -100%.");
    const factor = Math.pow(1 + rate / 100, Math.abs(years));
    const future = years > 0 ? amt * factor : amt / factor;
    const change = future - amt;
    const changePct = amt ? (change/amt*100) : 0;
    return { text: "$"+amt.toFixed(2)+" in "+start+" is equivalent to:\n\n$"+future.toFixed(2)+" in "+end+"\n\nInflation rate: "+rate+"% per year\nYears: "+Math.abs(years)+"\nTotal change: $"+change.toFixed(2)+" ("+changePct.toFixed(1)+"%)\n\nPurchasing power of $1 in "+start+" = $"+(amt?(future/amt).toFixed(4):"0")+" in "+end, status: "Inflation calculated." };
  }
  if (routeSlug === "love-calculator") {
    const n1 = (document.getElementById("loveName1")?.value || "").trim();
    const n2 = (document.getElementById("loveName2")?.value || "").trim();
    if (!n1 || !n2) throw new Error("Please enter both names.");
    const combined = (n1 + n2).toLowerCase().replace(/[^a-z]/g, "");
    let hash = 0;
    for (let i = 0; i < combined.length; i++) hash = (hash * 31 + combined.charCodeAt(i)) & 0x7fffffff;
    const score = 30 + (hash % 71);
    let verdict;
    if (score >= 90) verdict = "Soulmates! A truly magical connection.";
    else if (score >= 75) verdict = "Great compatibility! You complement each other well.";
    else if (score >= 60) verdict = "Good match with potential to grow stronger.";
    else if (score >= 45) verdict = "Some compatibility - communication is key.";
    else verdict = "Opposites can attract! With effort, anything is possible.";
    const hearts = "♥".repeat(Math.max(1, Math.round(score/10)));
    return { text: n1+" & "+n2+"\n\nLove score: "+score+"%\n\n"+hearts+"\n\n"+verdict, status: "Love calculated!" };
  }
  if (routeSlug === "net-worth-calculator") {
    const g = id => parseFloat(document.getElementById(id)?.value) || 0;
    const cash = g("nwCash"), inv = g("nwInv"), re = g("nwRe"), veh = g("nwVeh"), other = g("nwOther");
    const mort = g("nwMort"), carLoan = g("nwCarLoan"), cc = g("nwCc"), student = g("nwStudent"), debt = g("nwDebt");
    const totalAssets = cash + inv + re + veh + other;
    const totalLiabilities = mort + carLoan + cc + student + debt;
    const netWorth = totalAssets - totalLiabilities;
    const fmt = n => "$"+Math.abs(n).toLocaleString("en-US", {minimumFractionDigits:2,maximumFractionDigits:2});
    return { text: "ASSETS\n  Cash & savings: "+fmt(cash)+"\n  Investments: "+fmt(inv)+"\n  Real estate: "+fmt(re)+"\n  Vehicles: "+fmt(veh)+"\n  Other: "+fmt(other)+"\n  Total assets: "+fmt(totalAssets)+"\n\nLIABILITIES\n  Mortgage: "+fmt(mort)+"\n  Car loans: "+fmt(carLoan)+"\n  Credit cards: "+fmt(cc)+"\n  Student loans: "+fmt(student)+"\n  Other debts: "+fmt(debt)+"\n  Total liabilities: "+fmt(totalLiabilities)+"\n\n--------------\nNET WORTH: "+(netWorth<0?"-":"")+fmt(netWorth), status: "Net worth calculated." };
  }
  if (routeSlug === "auto-loan-calculator" || routeSlug === "car-payment-calculator") {
    const price = parseFloat(document.getElementById("autoPrice")?.value) || 0;
    const down = parseFloat(document.getElementById("autoDown")?.value) || 0;
    const trade = parseFloat(document.getElementById("autoTrade")?.value) || 0;
    const taxRate = (parseFloat(document.getElementById("autoTax")?.value) || 0) / 100;
    const apr = (parseFloat(document.getElementById("autoRate")?.value) || 0) / 100;
    const months = parseInt(document.getElementById("autoTerm")?.value) || 60;
    const tax = Math.max(0, price - trade) * taxRate;
    const principal = Math.max(0, price + tax - down - trade);
    const monthlyRate = apr / 12;
    const payment = monthlyRate ? principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1) : principal / months;
    const totalPaid = payment * months;
    const interest = totalPaid - principal;
    const fmt = n => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return { text: "Amount financed: " + fmt(principal) + "\nEstimated monthly payment: " + fmt(payment) + "\nSales tax estimate: " + fmt(tax) + "\nTotal loan payments: " + fmt(totalPaid) + "\nTotal interest: " + fmt(Math.max(0, interest)), status: "Auto payment calculated." };
  }
  if (routeSlug === "investment-calculator") {
    const start = parseFloat(document.getElementById("invStart")?.value) || 0;
    const monthly = parseFloat(document.getElementById("invMonthly")?.value) || 0;
    const annualRate = (parseFloat(document.getElementById("invRate")?.value) || 0) / 100;
    const years = Math.max(1, parseFloat(document.getElementById("invYears")?.value) || 1);
    const months = Math.round(years * 12);
    const r = annualRate / 12;
    const timing = document.getElementById("invTiming")?.value || "end";
    const futureStart = start * Math.pow(1 + r, months);
    const contributionFactor = r ? (Math.pow(1 + r, months) - 1) / r : months;
    const futureContrib = monthly * contributionFactor * (timing === "begin" ? (1 + r) : 1);
    const totalContributed = start + monthly * months;
    const futureValue = futureStart + futureContrib;
    const gain = futureValue - totalContributed;
    const fmt = n => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return { text: "Future value: " + fmt(futureValue) + "\nTotal contributions: " + fmt(totalContributed) + "\nEstimated growth: " + fmt(gain) + "\nMonths invested: " + months, status: "Investment growth calculated." };
  }
  if (routeSlug === "calorie-calculator") {
    const sex = document.getElementById("calSex")?.value || "male";
    const age = parseFloat(document.getElementById("calAge")?.value) || 30;
    const heightIn = parseFloat(document.getElementById("calHeight")?.value) || 70;
    const weightLb = parseFloat(document.getElementById("calWeight")?.value) || 180;
    const activity = parseFloat(document.getElementById("calActivity")?.value) || 1.55;
    const goalAdjust = parseFloat(document.getElementById("calGoal")?.value) || 0;
    const kg = weightLb * 0.45359237;
    const cm = heightIn * 2.54;
    const bmr = 10 * kg + 6.25 * cm - 5 * age + (sex === "male" ? 5 : -161);
    const maintenance = bmr * activity;
    const target = maintenance + goalAdjust;
    return { text: "BMR: " + Math.round(bmr).toLocaleString("en-US") + " calories/day\nMaintenance calories: " + Math.round(maintenance).toLocaleString("en-US") + " calories/day\nGoal target: " + Math.max(1200, Math.round(target)).toLocaleString("en-US") + " calories/day\nProtein range: " + Math.round(weightLb * 0.7) + "-" + Math.round(weightLb) + " g/day", status: "Calories calculated." };
  }
  if (routeSlug === "final-grade-calculator") {
    const current = calculatorNumber("fgCurrent", "Current grade", 0, 100);
    const desired = calculatorNumber("fgDesired", "Desired grade", 0, 100);
    const weight = calculatorNumber("fgWeight", "Final exam weight", Number.MIN_VALUE, 100) / 100;
    if (weight <= 0 || weight > 1) throw new Error("Final exam weight must be between 0 and 100.");
    const needed = (desired - current * (1 - weight)) / weight;
    const message = needed > 100 ? "That target requires more than 100% on the final." : needed < 0 ? "You have already secured that target grade." : "Score needed on final: " + needed.toFixed(2) + "%";
    return { text: message + "\nCurrent grade: " + current.toFixed(2) + "%\nDesired grade: " + desired.toFixed(2) + "%\nFinal weight: " + (weight * 100).toFixed(2) + "%", status: "Final grade calculated." };
  }
  if (routeSlug === "half-birthday-calculator") {
    const dateValue = document.getElementById("hbDate")?.value;
    if (!dateValue) throw new Error("Choose your birthday first.");
    const year = parseInt(document.getElementById("hbYear")?.value) || new Date().getFullYear();
    const [birthYear, birthMonth, birthDay] = dateValue.split("-").map(Number);
    const birthday = new Date(year, birthMonth - 1, birthDay);
    const half = new Date(birthday);
    half.setMonth(half.getMonth() + 6);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysAway = Math.round((half - today) / 86400000);
    const formatter = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    return { text: "Half birthday: " + formatter.format(half) + "\nBirthday used: " + formatter.format(birthday) + "\nDays from today: " + daysAway + "\nBirth year entered: " + birthYear, status: "Half birthday calculated." };
  }
  if (routeSlug === "twins-name-generator") {
    const style = document.getElementById("twinsStyle")?.value || "modern";
    const type = document.getElementById("twinsType")?.value || "mixed";
    const count = Math.min(20, Math.max(3, parseInt(document.getElementById("twinsCount")?.value) || 8));
    const banks = {
      modern: { girls: ["Ava", "Mia", "Luna", "Isla", "Nora", "Aria", "Ella", "Zoey"], boys: ["Noah", "Liam", "Leo", "Milo", "Ezra", "Kai", "Theo", "Owen"] },
      classic: { girls: ["Charlotte", "Amelia", "Grace", "Clara", "Alice", "Rose", "Lucy", "Eleanor"], boys: ["Henry", "James", "William", "Thomas", "Arthur", "Edward", "Charles", "George"] },
      nature: { girls: ["Ivy", "Hazel", "Willow", "Daisy", "Flora", "Skye", "River", "Autumn"], boys: ["Rowan", "Forest", "Ash", "Jasper", "Reed", "River", "Linden", "Orion"] },
      short: { girls: ["Mae", "Liv", "Eve", "Gia", "Ivy", "Ada", "Noa", "Rue"], boys: ["Max", "Leo", "Eli", "Ian", "Kai", "Jay", "Sam", "Ari"] }
    };
    const girls = banks[style].girls;
    const boys = banks[style].boys;
    const combos = [];
    for (let i = 0; combos.length < count && i < 80; i++) {
      const left = type === "boys" ? boys[i % boys.length] : girls[i % girls.length];
      const rightList = type === "girls" ? girls : boys;
      const right = rightList[(i * 3 + 1) % rightList.length];
      if (left !== right) combos.push(left + " & " + right);
    }
    return { text: combos.join("\n") + "\n\nStyle: " + style + "\nTip: Say pairs aloud with the last name to check rhythm.", status: "Twin name pairs generated.", visual: { type: "text", title: "Name pairs", value: combos[0] || "Names ready", meta: count + " twin name ideas" } };
  }
  if (routeSlug === "tip-calculator") {
    const bill = calculatorNumber("tipBill", "Bill amount", 0);
    const pct = calculatorNumber("tipPct", "Tip percentage", 0, 100);
    const party = calculatorNumber("tipParty", "Number of people", 1, Number.MAX_SAFE_INTEGER, true);
    const tipAmt = bill * pct / 100;
    const total = bill + tipAmt;
    return { text: "Tip amount: $" + tipAmt.toFixed(2) + "\nTotal bill: $" + total.toFixed(2) + "\nPer person (tip): $" + (tipAmt/party).toFixed(2) + "\nPer person (total): $" + (total/party).toFixed(2), status: "Tip calculated." };
  }
  if (routeSlug === "scientific-calculator") {
    const expr = document.getElementById("sciExpr")?.value?.trim() || "";
    try {
      const result = mathValue(expr, 0, { degrees: true });
      return { text: expr + " = " + result, status: "Calculated." };
    } catch {
      throw new Error("Invalid expression. Check parentheses and function names.");
    }
  }
  if (routeSlug === "online-stopwatch") {
    return { text: "Stopwatch ready. Use Start / Stop / Reset buttons above.", status: "Stopwatch initialized." };
  }
  if (routeSlug === "what-is-my-ip") {
    // Try several providers in order - if one is down or blocked by an
    // ad-blocker, fall through to the next. Each returns a normalized object.
    const ipType = ip => (ip && ip.includes(":")) ? "IPv6" : "IPv4";
    const providers = [
      async () => {
        const d = await (await fetch("https://ipwho.is/")).json();
        if (!d || d.success === false || !d.ip) throw new Error("ipwho");
        return { ip: d.ip, type: d.type, country: d.country, code: d.country_code, region: d.region, city: d.city, isp: d.connection && d.connection.isp, lat: d.latitude, lon: d.longitude };
      },
      async () => {
        const d = await (await fetch("https://ipapi.co/json/")).json();
        if (!d || d.error || !d.ip) throw new Error("ipapi");
        return { ip: d.ip, type: d.version === "IPv6" ? "IPv6" : ipType(d.ip), country: d.country_name, code: d.country_code, region: d.region, city: d.city, isp: d.org, lat: d.latitude, lon: d.longitude };
      },
      async () => {
        const d = await (await fetch("https://ipinfo.io/json")).json();
        if (!d || !d.ip) throw new Error("ipinfo");
        const loc = (d.loc || "").split(",");
        return { ip: d.ip, type: ipType(d.ip), country: d.country, code: d.country, region: d.region, city: d.city, isp: d.org, lat: loc[0], lon: loc[1] };
      },
      async () => {
        // Cloudflare trace - plain text, rarely blocked. IP + country only.
        const t = await (await fetch("https://www.cloudflare.com/cdn-cgi/trace")).text();
        const map = {};
        t.trim().split("\n").forEach(line => { const i = line.indexOf("="); if (i > 0) map[line.slice(0, i)] = line.slice(i + 1); });
        if (!map.ip) throw new Error("cf");
        return { ip: map.ip, type: ipType(map.ip), country: map.loc, code: map.loc };
      },
      async () => {
        const d = await (await fetch("https://api.ipify.org?format=json")).json();
        if (!d || !d.ip) throw new Error("ipify");
        return { ip: d.ip, type: ipType(d.ip) };
      },
    ];
    let data = null;
    for (const p of providers) {
      try { data = await p(); if (data && data.ip) break; } catch { /* try next */ }
    }
    if (!data || !data.ip) {
      throw new Error("Could not retrieve your IP. An ad-blocker or privacy extension may be blocking IP lookup services - try disabling it or use a different network.");
    }
    const dash = v => (v === 0 || v) ? v : "-";
    const lines = [
      "IP address: " + data.ip,
      "Type: " + dash(data.type),
      "Country: " + dash(data.country) + (data.code && data.code !== data.country ? " (" + data.code + ")" : ""),
      "Region: " + dash(data.region),
      "City: " + dash(data.city),
      "ISP / Org: " + dash(data.isp),
      "Latitude: " + dash(data.lat),
      "Longitude: " + dash(data.lon),
    ];
    return { text: lines.join("\n"), status: "IP address detected." };
  }
  if (routeSlug === "pomodoro-timer") {
    return { text: "Pomodoro timer ready. Use Start / Pause / Reset buttons above.", status: "Timer ready." };
  }
  if (routeSlug === "mortgage-calculator") {
    const price = calculatorNumber("mortPrice", "Home price", 0);
    const down = calculatorNumber("mortDown", "Down payment", 0, price);
    const P = price - down;
    const annualRate = calculatorNumber("mortRate", "Annual interest rate", 0, 100);
    const r = annualRate / 100 / 12;
    const n = calculatorNumber("mortTerm", "Loan term", 1, 100, true) * 12;
    const monthly = r === 0 ? P / n : P * r / -Math.expm1(-n * Math.log1p(r));
    const totalPaid = monthly * n;
    const totalInterest = totalPaid - P;
    const fmt = v => "$" + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return { text: "Loan amount: " + fmt(P) + "\nMonthly principal and interest: " + fmt(monthly) + "\nTotal loan payments: " + fmt(totalPaid) + "\nTotal interest: " + fmt(totalInterest) + "\nExcludes property taxes, insurance, PMI, HOA fees and closing costs.", status: "Mortgage calculated." };
  }
  if (routeSlug === "gpa-calculator") {
    const gpaMap = {"A+":4.0,"A":4.0,"A-":3.7,"B+":3.3,"B":3.0,"B-":2.7,"C+":2.3,"C":2.0,"C-":1.7,"D+":1.3,"D":1.0,"D-":0.7,"F":0.0};
    if (document.getElementById("gpaScale")) {
      let scale;try { scale=JSON.parse(document.getElementById("gpaScale").value); } catch { throw new Error("Grade points must be valid JSON."); }
      for(const grade of Object.keys(gpaMap)) { if(typeof scale[grade]!=="number"||!Number.isFinite(scale[grade])||scale[grade]<0||scale[grade]>5)throw new Error(`Enter points between 0 and 5 for ${grade}.`);gpaMap[grade]=scale[grade]; }
    }
    const rows = document.querySelectorAll(".gpa-row");
    let points = 0, totalCredits = 0;
    rows.forEach(row => {
      const grade = row.querySelector(".gpa-grade")?.value;
      const credits = parseFloat(row.querySelector(".gpa-credits")?.value) || 0;
      points += (gpaMap[grade] ?? 0) * credits;
      totalCredits += credits;
    });
    if (totalCredits <= 0) throw new Error("Enter at least one course with positive credits.");
    const gpa = (points / totalCredits).toFixed(2);
    return { text: "GPA: " + gpa + " / " + Math.max(...Object.values(gpaMap)).toFixed(2) + "\nTotal credits: " + totalCredits, status: "GPA calculated." };
  }
  if (routeSlug === "grade-calculator") {
    const rows = document.querySelectorAll(".grade-row");
    let weightedSum = 0, totalWeight = 0;
    rows.forEach(row => {
      const scoreRaw=row.querySelector('.grade-score')?.value?.trim(),weightRaw=row.querySelector('.grade-weight')?.value?.trim();
      const score=Number(scoreRaw),weight=Number(weightRaw);
      if(!scoreRaw||!weightRaw||!Number.isFinite(score)||!Number.isFinite(weight)||score<0||score>100||weight<0||weight>100)throw new Error('Each assignment needs a score and weight between 0 and 100.');
      weightedSum += score * weight;
      totalWeight += weight;
    });
    if (!totalWeight) throw new Error("Total weight must be greater than 0.");
    const exactAverage = weightedSum / totalWeight;
    if (!Number.isFinite(exactAverage)) throw new Error("The entered scores and weights are outside the supported range.");
    const final = exactAverage.toFixed(2);
    const thresholds=["A","B","C","D"].map((grade,i)=>document.getElementById(`grade${grade}`)?calculatorNumber(`grade${grade}`,`${grade} threshold`,0,100):90-i*10);
    if(thresholds.some((v,i)=>i&&v>=thresholds[i-1]))throw new Error("Grade thresholds must decrease from A to D.");
    const letter = exactAverage >= thresholds[0] ? "A" : exactAverage >= thresholds[1] ? "B" : exactAverage >= thresholds[2] ? "C" : exactAverage >= thresholds[3] ? "D" : "F";
    return { text: "Final grade: " + final + "%\nLetter grade: " + letter + " (thresholds applied before display rounding)\nTotal weight used: " + totalWeight + "%", status: "Grade calculated." };
  }
  if (routeSlug === "compound-interest-calculator") {
    const P = calculatorNumber("ciPrincipal", "Principal", 0);
    const r = calculatorNumber("ciRate", "Annual interest rate", 0, 100) / 100;
    const n = calculatorNumber("ciFreq", "Compounding frequency", 1, 365, true);
    const t = calculatorNumber("ciYears", "Years", 0, 1000);
    const A = P * Math.pow(1 + r/n, n*t);
    if (!Number.isFinite(A)) throw new Error("Result exceeds the supported numeric range. Reduce the rate, term or principal.");
    const interest = A - P;
    const fmt = v => "$" + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return { text: "Future value: " + fmt(A) + "\nInterest earned: " + fmt(interest) + "\nPrincipal: " + fmt(P), status: "Compound interest calculated." };
  }
  if (routeSlug === "sleep-calculator") {
    const mode = document.getElementById("sleepMode")?.value;
    const timeVal = document.getElementById("sleepTime")?.value || "07:00";
    const parts = timeVal.split(":");
    const h = parseInt(parts[0]), m = parseInt(parts[1]);
    const CYCLE = 90;
    const results = [];
    const fmtT = (totalMin) => {
      const d = new Date(); d.setHours(0,0,0,0); d.setMinutes(totalMin % 1440);
      return d.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
    };
    if (mode === "wake") {
      const wakeMin = h*60+m;
      const fallAsleepOffset = 14;
      for (let cycles = 6; cycles >= 4; cycles--) {
        const bedMin = ((wakeMin - cycles*CYCLE - fallAsleepOffset) + 1440) % 1440;
        results.push(cycles + " cycles (" + (cycles*1.5) + "h): Sleep at " + fmtT(bedMin));
      }
      return { text: "To wake at " + timeVal + ":\n" + results.join("\n"), status: "Sleep times calculated." };
    } else {
      const bedMin = h*60+m+14;
      for (let cycles = 4; cycles <= 6; cycles++) {
        const wakeMin = (bedMin + cycles*CYCLE) % 1440;
        results.push(cycles + " cycles (" + (cycles*1.5) + "h): Wake at " + fmtT(wakeMin));
      }
      return { text: "If you sleep at " + timeVal + ":\n" + results.join("\n"), status: "Wake times calculated." };
    }
  }
  if (routeSlug === "hours-calculator") {
    const start = document.getElementById("hoursStart")?.value || "09:00";
    const end = document.getElementById("hoursEnd")?.value || "17:30";
    const brk = parseInt(document.getElementById("hoursBreak")?.value) || 0;
    const toMin = t => { const p = t.split(":"); return parseInt(p[0])*60+parseInt(p[1]); };
    let diff = toMin(end) - toMin(start);
    if (diff < 0) diff += 1440;
    const net = Math.max(0, diff - brk);
    const fmtDur = m => Math.floor(m/60) + "h " + (m%60) + "m";
    return { text: "Total time: " + fmtDur(diff) + "\nBreak: " + brk + "m\nNet working time: " + fmtDur(net) + "\nDecimal hours: " + (net/60).toFixed(2) + "h", status: "Hours calculated." };
  }
  if (routeSlug === "typing-speed-test") {
    return { text: "Use the typing test above to measure your speed.", status: "Typing test complete." };
  }
  if (routeSlug === "qr-code-generator") {
    const result = await drawQrCode(input);
    return { text: result.text, download: { content: result.svg, name: "formatnest-qr.svg", type: "image/svg+xml" }, status: "Scannable QR code generated." };
  }
  if (routeSlug === "barcode-generator") {
    const text = `*${input.replace(/\*/g, "")}*`;
    return { text, status: "Barcode text generated. Use Code 39 compatible scanners." };
  }
  if (routeSlug === "qr-code-reader") {
    const text = await readQrFromUpload();
    return { text, download: { content: text, name: "formatnest-qr-result.txt" }, status: "QR code decoded." };
  }
  return { text: input };
}

function convertVisualFile(file, output, quality, maxWidth, mode) {
  if (mode === "background") return removeImageBackground(file, output, quality);
  if (mode === "upscale") return upscaleImage(file, output, quality, maxWidth || 2);
  if (mode === "targetkb") return resizeImageByKb(file, output, maxWidth || 200);
  if (mode === "passport") return makePassportPhoto(file, output, quality);
  if (mode === "signature") return makeSignatureImage(file, output, quality);
  return convertImage(file, output, quality, maxWidth);
}

function updateSelectedFile(input, uploadLabel, download) {
  const files = [...(input?.files || [])];
  const file = files[0];
  const strong = uploadLabel?.querySelector("strong");
  const small = uploadLabel?.querySelector("small");
  if (download) {
    download.classList.add("disabled");
    download.removeAttribute("href");
  }
  if (!file) {
    uploadLabel?.classList.remove("has-file");
    if (strong) strong.textContent = "Upload file";
    if (small) small.textContent = "Drag and drop or choose a file from your device.";
    renderFileInsights([]);
    return;
  }
  uploadLabel?.classList.add("has-file");
  if (strong) strong.textContent = files.length > 1 ? `${files.length} files selected` : file.name;
  if (small) {
    const totalSize = files.reduce((sum, item) => sum + item.size, 0);
    const names = files.slice(0, 3).map((item) => item.name).join(", ");
    small.textContent = `${formatBytes(totalSize)} selected: ${names}${files.length > 3 ? `, +${files.length - 3} more` : ""}. Click Convert when ready.`;
  }
  renderFileInsights(files);
  setStatus(files.length > 1 ? `Selected ${files.length} files.` : `Selected: ${file.name}`);
}

function renderFileInsights(files) {
  const panel = $("#fileInsights");
  if (!panel) return;
  if (!files.length) {
    panel.textContent = "Upload files to see type, size, and batch details.";
    return;
  }
  const total = files.reduce((sum, file) => sum + file.size, 0);
  const types = [...new Set(files.map((file) => detectImageFormat(file).toUpperCase()))].join(", ");
  const largest = files.reduce((max, file) => file.size > max.size ? file : max, files[0]);
  panel.innerHTML = `<strong>${files.length} file${files.length === 1 ? "" : "s"} selected</strong>
    <span>Total size: ${formatBytes(total)}</span>
    <span>Detected type${files.length === 1 ? "" : "s"}: ${escapeHtml(types || "Unknown")}</span>
    <span>Largest file: ${escapeHtml(largest.name)} (${formatBytes(largest.size)})</span>`;
}

function detectImageFormat(file) {
  const typeMap = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/bmp": "bmp",
    "image/svg+xml": "svg"
  };
  if (typeMap[file.type]) return typeMap[file.type];
  const ext = file.name.toLowerCase().split(".").pop() || "file";
  return ext === "jpeg" ? "jpg" : ext;
}

function targetFormatsFor(file, preferred) {
  const source = detectImageFormat(file);
  const base = source === "svg" ? ["png", "jpg", "webp"] : ["jpg", "png", "webp"];
  const formats = base.filter((item) => item !== source);
  if (["jpg", "png", "webp"].includes(source)) formats.push(source);
  return [preferred, ...formats].filter((item, index, list) => item && list.indexOf(item) === index);
}

function renderExactBatchChoices(input, preferred) {
  const form = $("#exactToolForm");
  const files = [...(input?.files || [])];
  form.querySelector(".exact-batch-panel")?.remove();
  if (!files.length) return;
  const rows = files.map((file, index) => {
    const options = targetFormatsFor(file, preferred).map((item) => `<option value="${item}">${item.toUpperCase()}</option>`).join("");
    return `<li class="batch-item">
      <span><strong>${escapeHtml(file.name)}</strong><small>${formatBytes(file.size)} · detected ${detectImageFormat(file).toUpperCase()}</small></span>
      <label>Convert to <select class="exact-batch-format" data-index="${index}">${options}</select></label>
    </li>`;
  }).join("");
  const panel = document.createElement("div");
  panel.className = "exact-batch-panel batch-panel";
  panel.innerHTML = `<div class="batch-head"><strong>${files.length} image${files.length === 1 ? "" : "s"} selected</strong><span>Wattcrunch detected each upload format.</span></div><ul class="batch-list">${rows}</ul>`;
  form.querySelector(".tool-actions")?.before(panel);
}

function renderExactBatchResults(results) {
  const form = $("#exactToolForm");
  form.querySelector(".exact-batch-panel")?.remove();
  const rows = results.map((result) => {
    const url = URL.createObjectURL(result.blob);
    return `<li class="batch-item complete">
      <span><strong>${escapeHtml(result.name)}</strong><small>${formatBytes(result.blob.size)}</small></span>
      <a class="mini-button" href="${url}" download="${escapeHtml(result.name)}">Download</a>
    </li>`;
  }).join("");
  const panel = document.createElement("div");
  panel.className = "exact-batch-panel batch-panel";
  panel.innerHTML = `<div class="batch-head"><strong>${results.length} converted files</strong><span>Download one by one or use the ZIP button.</span></div><ul class="batch-list">${rows}</ul>`;
  form.querySelector(".tool-actions")?.before(panel);
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
}

async function pollJob(jobId, signal) {
  const {waitForJob}=await import('./backend-client.mjs');return waitForJob(API_BASE,jobId,signal,status=>setStatus(`Server job: ${status}`));
}

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function formatDecimalFeetInches(decimalFeet) {
  const sign = decimalFeet < 0 ? "-" : "";
  let feet = Math.floor(Math.abs(decimalFeet));
  let inches = Number(((Math.abs(decimalFeet) - feet) * 12).toFixed(2));
  if (inches >= 12) { feet += 1; inches = 0; }
  return `${sign}${feet} ft ${inches.toFixed(2)} in`;
}

function setupExchangeTool(route) {
  const [groupKey, defaultFrom, defaultTo] = route;
  const group = exchangeGroups[groupKey];
  prepareCalculatorPage();
  const from = $("#exchangeFrom");
  const to = $("#exchangeTo");
  const amount = $("#exchangeAmount");
  const result = $("#exchangeResult");
  const options = Object.keys(group).map((unit) => `<option value="${unit}">${unitLabel(unit)}</option>`).join("");
  from.innerHTML = options;
  to.innerHTML = options;
  from.value = defaultFrom;
  to.value = defaultTo;
  const update = () => {
    const raw = amount.value.trim();
    if (!raw || !Number.isFinite(Number(raw))) {
      result.textContent = "Enter a valid amount.";
      return;
    }
    const value = Number(raw);
    if (groupKey === "weight" && value < 0) {
      result.textContent = "Weight cannot be negative. Enter zero or a positive value.";
      setStatus("Enter a non-negative weight.");
      return;
    }
    const converted = convertUnitValue(value, group, from.value, to.value, groupKey);
    if (!Number.isFinite(converted)) {
      result.textContent = "This value is outside the supported conversion range.";
      setStatus("Try a smaller value.");
      return;
    }
    let output = `${formatNumber(value, 6)} ${unitLabel(from.value)} = ${formatNumber(converted, 2)} ${unitLabel(to.value)}`;
    if (slug === "meter-to-feet" && from.value === "m" && to.value === "ft") {
      output += ` (${formatDecimalFeetInches(converted)})`;
    }
    result.textContent = output;
  };
  $("#exactToolForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    update();
  });
  update();
  if (groupKey === "currency") loadLiveCurrencyRates(update);
  if (groupKey === "crypto") loadLiveCryptoRates(update);
  [from, to, amount].forEach((el) => el.addEventListener("input", update));
}

function convertUnitValue(value, group, fromUnit, toUnit, groupKey) {
  if (groupKey === "currency" || groupKey === "crypto") return value / group[fromUnit] * group[toUnit];
  return unitFromBase(unitToBase(value, group[fromUnit]), group[toUnit]);
}

function unitToBase(value, unit) {
  return typeof unit === "object" ? unit.toBase(value) : value * unit;
}

function unitFromBase(value, unit) {
  return typeof unit === "object" ? unit.fromBase(value) : value / unit;
}

function unitLabel(unit) {
  const labels = {
    m: "meters", cm: "centimeters", mm: "millimeters", km: "kilometers", ft: "feet", in: "inches", yd: "yards", mi: "miles", nmi: "nautical miles", micrometer: "micrometers", nm: "nanometers",
    kg: "kilograms", g: "grams", mg: "milligrams", lb: "pounds", oz: "ounces", st: "stone", ton: "metric tons", ust: "US tons", ct: "carats",
    sqm: "square meters", sqft: "square feet", sqin: "square inches", sqyd: "square yards", sqkm: "square kilometers", sqmi: "square miles",
    l: "liters", ml: "milliliters", cubicm: "cubic meters", cc: "cubic centimeters", gal: "US gallons", ukgal: "UK gallons", qt: "quarts", pt: "pints", cup: "cups", floz: "fluid ounces", tbsp: "tablespoons", tsp: "teaspoons",
    kph: "km/h", mph: "mph", mps: "m/s", fps: "ft/s", knot: "knots", mach: "Mach", minperkm: "min/km",
    bit: "bits", B: "bytes"
  };
  return labels[unit] || unit;
}

function setupSpecialTool() {
  prepareCalculatorPage();
  renderSpecialInputs();
  const amount = $("#exchangeAmount");
  const result = $("#exchangeResult");
  const update = () => {
    const value = Number($("#exchangeAmount")?.value) || 0;
    if (slug === "celsius-to-fahrenheit") result.textContent = `${formatNumber(value)} C = ${formatNumber(value * 9 / 5 + 32)} F`;
    else if (slug === "time-zone-converter") result.textContent = convertTimeZone();
    else if (slug === "age-calculator") result.textContent = calculateAge();
    else if (slug === "loan-emi-calculator") result.textContent = calculateLoan();
    else if (slug === "percentage-calculator") result.textContent = calculatePercentage();
    else if (slug === "screen-dpi-calculator") result.textContent = calculateDpi();
    setStatus("Result updated.");
  };
  $("#exactToolForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    update();
  });
  $("#exactToolForm").querySelectorAll("input, select").forEach((control) => control.addEventListener("input", () => setStatus("Press calculate to use this tool.")));
  result.textContent = "Ready. Press calculate to get a result.";
}

function prepareCalculatorPage() {
  $("#toolDownload")?.remove();
  const status = $("#toolStatus");
  if (status) status.textContent = "Ready. Enter a value and press calculate.";
  const card = $("#exactToolForm");
  card?.classList.add("calculator-card");
}

async function loadLiveCurrencyRates(onUpdate) {
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/USD", { cache: "no-store" });
    if (!response.ok) throw new Error("Currency rate service unavailable");
    const data = await response.json();
    Object.keys(exchangeGroups.currency).forEach((code) => {
      if (data.rates?.[code]) exchangeGroups.currency[code] = data.rates[code];
    });
    setStatus(`Live currency rates loaded${data.time_last_update_utc ? `: ${data.time_last_update_utc}` : "."}`);
    onUpdate();
  } catch {
    setStatus("Using fallback currency rates because live rates are temporarily unavailable.");
  }
}

async function loadLiveCryptoRates(onUpdate) {
  try {
    const response = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,binancecoin,solana,ripple,dogecoin&vs_currencies=usd", { cache: "no-store" });
    if (!response.ok) throw new Error("Crypto rate service unavailable");
    const data = await response.json();
    const prices = { BTC: data.bitcoin?.usd, ETH: data.ethereum?.usd, BNB: data.binancecoin?.usd, SOL: data.solana?.usd, XRP: data.ripple?.usd, DOGE: data.dogecoin?.usd };
    Object.entries(prices).forEach(([code, price]) => { if (Number.isFinite(price) && price > 0) exchangeGroups.crypto[code] = 1 / price; });
    setStatus("Live crypto prices loaded from CoinGecko.");
    onUpdate();
  } catch {
    setStatus("Using fallback crypto prices because live rates are temporarily unavailable.");
  }
}

function renderSelectedFileList(input, uploadLabel) {
  const form = input?.closest("form");
  if (!form) return;
  form.querySelector(".selected-file-list")?.remove();
  const files = [...(input.files || [])];
  if (!files.length) return;
  const list = document.createElement("ul");
  list.className = "selected-file-list";
  list.innerHTML = files.map((file, index) => `<li><span><strong>${escapeHtml(file.name)}</strong><small>${formatBytes(file.size)}</small></span><button type="button" aria-label="Remove ${escapeHtml(file.name)}" data-remove-file="${index}">Remove</button></li>`).join("");
  uploadLabel?.after(list);
  list.querySelectorAll("[data-remove-file]").forEach((button) => button.addEventListener("click", () => {
    const remaining = files.filter((_, index) => index !== Number(button.dataset.removeFile));
    const transfer = new DataTransfer();
    remaining.forEach((file) => transfer.items.add(file));
    input.files = transfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }));
}

function renderSpecialInputs() {
  const grid = $("#exactToolForm")?.querySelector(".tool-converter-grid");
  if (!grid) return;
  if (slug === "time-zone-converter") {
    const zones = ["UTC", "Asia/Karachi", "Asia/Dubai", "Asia/Kolkata", "Europe/London", "Europe/Paris", "America/New_York", "America/Los_Angeles", "Asia/Tokyo", "Australia/Sydney"];
    const options = zones.map((zone) => `<option value="${zone}">${zone}</option>`).join("");
    grid.innerHTML = `<label>Date and time<input id="tzTime" type="datetime-local" /></label><label>From<select id="tzFrom">${options}</select></label><label>To<select id="tzTo">${options}</select></label>`;
    $("#tzTime").value = new Date().toISOString().slice(0, 16);
    $("#tzFrom").value = "Asia/Karachi";
    $("#tzTo").value = "UTC";
    return;
  }
  if (slug === "age-calculator") {
    grid.innerHTML = `<label>Birth date<input id="birthDate" type="date" /></label>`;
    return;
  }
  if (slug === "loan-emi-calculator") {
    grid.innerHTML = `<label>Loan amount<input id="loanAmount" type="number" value="10000" min="0" step="any" /></label><label>Annual rate %<input id="loanRate" type="number" value="8" min="0" step="any" /></label><label>Months<input id="loanMonths" type="number" value="36" min="1" step="1" /></label>`;
    return;
  }
  if (slug === "percentage-calculator") {
    grid.innerHTML = `<label>Value<input id="percentValue" type="number" value="10" step="any" /></label><label>Total<input id="percentTotal" type="number" value="100" step="any" /></label>`;
    return;
  }
  if (slug === "screen-dpi-calculator") {
    grid.innerHTML = `<label>Width pixels<input id="screenWidth" type="number" value="1920" min="1" step="1" /></label><label>Height pixels<input id="screenHeight" type="number" value="1080" min="1" step="1" /></label><label>Diagonal inches<input id="screenDiagonal" type="number" value="24" min="1" step="any" /></label>`;
    return;
  }
  grid.innerHTML = `<label>Celsius<input id="exchangeAmount" type="number" value="1" step="any" /></label>`;
}

function convertTimeZone() {
  const input = $("#tzTime")?.value;
  if (!input) return "Choose a date and time.";
  const source = $("#tzFrom").value;
  const target = $("#tzTo").value;
  const date = new Date(input);
  const sourceText = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: source }).format(date);
  const targetText = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: target }).format(date);
  return `${sourceText} ${source} = ${targetText} ${target}`;
}

function calculateAge() {
  const value = $("#birthDate")?.value;
  if (!value) return "Enter a birth date.";
  const birth = new Date(`${value}T00:00:00`);
  const today = new Date();
  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();
  if (days < 0) {
    months -= 1;
    days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return `${years} years, ${months} months, ${days} days`;
}

function calculateLoan() {
  const principal = Number($("#loanAmount")?.value) || 0;
  const monthlyRate = ((Number($("#loanRate")?.value) || 0) / 100) / 12;
  const months = Number($("#loanMonths")?.value) || 1;
  const payment = monthlyRate ? principal * monthlyRate * (1 + monthlyRate) ** months / ((1 + monthlyRate) ** months - 1) : principal / months;
  return `${formatNumber(payment)} per month`;
}

function calculatePercentage() {
  const value = Number($("#percentValue")?.value) || 0;
  const total = Number($("#percentTotal")?.value) || 0;
  const percent = total ? value / total * 100 : 0;
  return `${formatNumber(value)} is ${formatNumber(percent)}% of ${formatNumber(total)}`;
}

function calculateDpi() {
  const width = Number($("#screenWidth")?.value) || 0;
  const height = Number($("#screenHeight")?.value) || 0;
  const diagonal = Number($("#screenDiagonal")?.value) || 1;
  return `${formatNumber(Math.sqrt(width ** 2 + height ** 2) / diagonal)} PPI`;
}

async function convertImage(file, output, quality, maxWidth) {
  const normalized = normalizeImageOutput(output);
  const workerResult = runImageWorkerTask({ type: "convert", file, mime: imageMime(normalized), quality, maxWidth: maxWidth || null });
  if (workerResult) {
    const result = await workerResult;
    return { blob: result.blob, name: rename(file.name, normalized) };
  }
  if(normalized === "avif" || document.getElementById("webpMode")?.value === "lossless") throw new Error("AVIF and lossless encoding require a browser with Web Workers and OffscreenCanvas.");
  const image = await loadImage(file);
  const scale = maxWidth ? Math.min(1, maxWidth / image.width) : 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const ctx = canvas.getContext("2d");
  if (normalized === "jpg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const mime = imageMime(normalized);
  const blob = mime === "image/webp" ? await canvasToCompressedWebp(canvas, quality, file?.size) : await canvasToBlob(canvas, mime, quality);
  return { blob, name: rename(file.name, normalized) };
}

async function removeImageBackground(file, output, quality) {
  const image = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const r = pixels.data[i];
    const g = pixels.data[i + 1];
    const b = pixels.data[i + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (max > 225 && max - min < 32) pixels.data[i + 3] = 0;
  }
  ctx.putImageData(pixels, 0, 0);
  const normalized = normalizeImageOutput(output === "jpg" ? "jpg" : "png");
  const blob = imageMime(normalized) === "image/webp" ? await canvasToCompressedWebp(canvas, quality, file?.size) : await canvasToBlob(canvas, imageMime(normalized), quality);
  return { blob, name: rename(file.name, normalized) };
}

async function upscaleImage(file, output, quality, scaleOrWidth) {
  const image = await loadImage(file);
  const scale = scaleOrWidth > 10 ? scaleOrWidth / image.width : Math.max(1, Math.min(4, scaleOrWidth));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const normalized = normalizeImageOutput(output);
  const mime = imageMime(normalized);
  const blob = mime === "image/webp" ? await canvasToCompressedWebp(canvas, quality, file?.size) : await canvasToBlob(canvas, mime, quality);
  return { blob, name: rename(file.name, normalized) };
}

async function resizeImageByKb(file, output, targetKb) {
  const normalized = normalizeImageOutput(output);
  if(normalized === "avif" && !window.Worker) throw new Error("AVIF encoding requires Web Workers.");
  const workerResult = runImageWorkerTask({ type: "target", file, mime: imageMime(normalized), quality: 0.9, targetBytes: Math.max(1024, Number(targetKb) * 1024) });
  if (workerResult) {
    const result = await workerResult;
    return { blob: result.blob, name: rename(file.name, normalized) };
  }
  const image = await loadImage(file);
  let quality = 0.9;
  let scale = 1;
  let best;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = imageMime(normalized) === "image/webp" ? await canvasToCompressedWebp(canvas, quality, file?.size) : await canvasToBlob(canvas, imageMime(normalized), quality);
    best = blob;
    if (blob.size <= targetKb * 1024) break;
    quality = Math.max(0.45, quality - 0.08);
    scale *= 0.88;
  }
  if (best.size > targetKb * 1024) throw new Error("Target size could not be reached. Choose a larger target.");
  if (best.type !== imageMime(normalized)) throw new Error("This browser cannot encode the selected format.");
  return { blob: best, name: rename(file.name, normalizeImageOutput(output)) };
}

async function makePassportPhoto(file, output, quality) {
  const image = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 600;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const side = Math.min(image.width, image.height);
  const sx = (image.width - side) / 2;
  const sy = (image.height - side) / 2;
  ctx.drawImage(image, sx, sy, side, side, 60, 40, 480, 480);
  ctx.strokeStyle = "#d8e0e8";
  ctx.strokeRect(60, 40, 480, 480);
  const normalized = output === "png" ? "png" : normalizeImageOutput(output);
  const blob = imageMime(normalized) === "image/webp" ? await canvasToCompressedWebp(canvas, quality, file?.size) : await canvasToBlob(canvas, imageMime(normalized), quality);
  return { blob, name: rename(file.name, normalized) };
}

async function makeSignatureImage(file, output, quality) {
  const image = await loadImage(file);
  const width = 600;
  const scale = width / image.width;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = Math.max(120, Math.round(image.height * scale));
  const ctx = canvas.getContext("2d");
  const normalized = normalizeImageOutput(output);
  ctx.fillStyle = normalized === "jpg" || normalized === "jpeg" ? "#fff" : "rgba(255,255,255,0)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = imageMime(normalized) === "image/webp" ? await canvasToCompressedWebp(canvas, quality, file?.size) : await canvasToBlob(canvas, imageMime(normalized), quality);
  return { blob, name: rename(file.name, normalized) };
}

function normalizeImageOutput(output) {
  if (output === "bmp") return "png";
  return output || "png";
}

function imageMime(output) {
  if (output === "jpg" || output === "jpeg") return "image/jpeg";
  if (output === "webp") return "image/webp";
  if (output === "avif") return "image/avif";
  return "image/png";
}

async function imageToBase64(file) {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  const text = `data:${file.type || "application/octet-stream"};base64,${btoa(binary)}`;
  return makeTextBlob(text, file.name, "txt");
}

async function convertImageToPdf(file, quality, maxWidth) {
  const image = await loadImage(file);
  const scale = maxWidth ? Math.min(1, maxWidth / image.width) : 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const jpg = await canvasToBlob(canvas, "image/jpeg", quality);
  return { blob: await jpegToPdf(jpg, canvas.width, canvas.height), name: rename(file.name, "pdf") };
}

async function convertText(file, output) {
  const text = await file.text();
  if (output === "base64") return makeTextBlob(btoa(unescape(encodeURIComponent(text))), file.name, "txt");
  if (output === "html") return makeTextBlob(`<!doctype html><html><body><pre>${escapeHtml(text)}</pre></body></html>`, file.name, "html", "text/html");
  return makeTextBlob(text, file.name, "txt");
}

async function convertData(file, output) {
  const {recordsFromCsv,rowsFromRecords,parseCsv}=await import('/csv-data.mjs'),{csvText,spreadsheetBlob}=await import('/tabular-export.mjs');
  const text = await file.text();
  const lower = file.name.toLowerCase();
  let data = lower.endsWith(".csv") ? recordsFromCsv(text) : lower.endsWith(".xml") ? xmlToJson(text) : JSON.parse(text);
  if (output === "json") return makeTextBlob(JSON.stringify(data, null, 2), file.name, "json", "application/json");
  if (output === "csv") return makeTextBlob(csvText(rowsFromRecords(data)), file.name, "csv", "text/csv");
  if (output === "xlsx") return {blob:await spreadsheetBlob(parseCsv(text)),name:rename(file.name,'xlsx')};
  return makeTextBlob(jsonToXml(data), file.name, "xml", "application/xml");
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = URL.createObjectURL(file);
  });
}

function runImageWorkerTask(task) {
  if (!window.Worker || !window.createImageBitmap || !window.OffscreenCanvas) return null;
  const worker = new Worker(new URL("../image-worker.js", window.location.href));
  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const promise = new Promise((resolve, reject) => {
    worker.onmessage = (event) => {
      const data = event.data || {};
      if (data.id !== id) return;
      if (typeof data.progress === "number") { setStatus(`Processing image: ${Math.round(data.progress*100)}%`); return; }
      worker.terminate();
      activeImageWorkerRequest = null;
      if (data.ok) resolve(data);
      else reject(Object.assign(new Error(data.error || "Image processing failed."), { name: data.name || "Error" }));
    };
    worker.onerror = () => {
      worker.terminate();
      activeImageWorkerRequest = null;
      reject(new Error("Image worker failed."));
    };
    activeImageWorkerRequest = {
      cancel() {
        worker.postMessage({ cancel: id });
        worker.terminate();
        activeImageWorkerRequest = null;
        reject(new DOMException("Conversion cancelled.", "AbortError"));
      }
    };
    worker.postMessage({ ...task, id, lossless: task.mime === "image/webp" && document.getElementById("webpMode")?.value === "lossless" });
  });
  return promise;
}

function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
}

function renderImageQualityPreview(original, output) {
  const form = $("#exactToolForm");
  if (!form || !original || !output) return;
  const previous=form.querySelector(".image-quality-preview");previous?.cleanup?.();previous?.remove();
  const panel = document.createElement("div");
  panel.className = "image-quality-preview";
  form.querySelector(".tool-actions")?.before(panel);
  import("./image-comparison.mjs").then(({mountComparison})=>{
    if(!panel.isConnected)return;
    panel.cleanup=mountComparison(panel,original,output);
    const summary=document.createElement("p");summary.className=output.size>=original.size?"compression-warning":"";summary.textContent=`Original: ${formatBytes(original.size)}. Output: ${formatBytes(output.size)}. ${output.size>=original.size?"Output is not smaller; keep the original or adjust dimensions/quality.":`${(100-output.size/original.size*100).toFixed(1)}% smaller.`}`;panel.append(summary);
    appendWorkflowActions(panel,output,rename(original.name,output.type.split("/")[1]||"webp"));
  }).catch(error=>setStatus(error.message));
}

function appendWorkflowActions(container,blob,name) {
  const row=document.createElement("div");row.className="workflow-actions";
  const routes=blob.type.startsWith("image/") ? [["Resize","image-resize"],["Compress","image-compress"],["Convert to WebP","png-to-webp"],["Create image package","responsive-image-generator"]] : blob.type==="application/pdf" ? [["Compress PDF","pdf-compress"],["Split PDF","pdf-split"]] : [];
  routes.forEach(([label,route])=>{if(route===slug)return;const button=document.createElement("button");button.type="button";button.className="button secondary";button.textContent=label;button.addEventListener("click",async()=>{button.disabled=true;try{const {storeFile}=await import("./workflow-store.mjs");const key=await storeFile(blob,name);window.location.href=`/tools/${route}.html#workflow=${key}`;}catch(error){setStatus(error.message);button.disabled=false;}});row.append(button);});container.append(row);
}

function appendRemotePdfWorkflow(url,name) {
  const form=$("#exactToolForm");form.querySelector(".pdf-workflow")?.remove();const row=document.createElement("div");row.className="workflow-actions pdf-workflow";
  for(const [label,route] of [["Compress PDF","pdf-compress"],["Split PDF","pdf-split"],["Extract Markdown","pdf-to-markdown"]]){if(route===slug)continue;const button=document.createElement("button");button.type="button";button.className="button secondary";button.textContent=label;button.addEventListener("click",async()=>{button.disabled=true;try{setStatus("Loading result for next step...");const response=await fetch(url);if(!response.ok)throw new Error("Result could not be fetched. Download it to continue.");const blob=await response.blob();const {storeFile}=await import("./workflow-store.mjs");const key=await storeFile(new Blob([blob],{type:"application/pdf"}),name);location.href=`/tools/${route}.html#workflow=${key}`;}catch(error){button.disabled=false;setStatus(error.message);}});row.append(button);}form.querySelector(".tool-status")?.after(row);
}

function renderImageInputPreview(file) {
  const form = $("#exactToolForm");
  if (!form || !file) return;
  form.querySelector(".image-quality-preview")?.remove();
  const panel = document.createElement("div");
  panel.className = "image-quality-preview";
  const url = URL.createObjectURL(file);
  panel.innerHTML = `<figure><img src="${url}" alt="Selected image preview"><figcaption>Selected image · ${formatBytes(file.size)}</figcaption></figure>`;
  form.querySelector(".tool-actions")?.before(panel);
}

async function canvasToCompressedWebp(canvas, requestedQuality = 0.88, sourceSize = Infinity) {
  const start = Math.min(0.9, Math.max(0.82, requestedQuality));
  const qualities = [...new Set([start, 0.86, 0.82, 0.78, 0.74])].sort((a, b) => b - a);
  const candidates = [];
  for (const qualityValue of qualities) {
    const blob = await canvasToBlob(canvas, "image/webp", qualityValue);
    if (blob) candidates.push({ blob, qualityValue });
    if (blob && blob.size < sourceSize) return blob;
  }
  return candidates.sort((a, b) => a.blob.size - b.blob.size)[0]?.blob || canvasToBlob(canvas, "image/webp", start);
}

async function jpegToPdf(jpegBlob, width, height) {
  const bytes = new Uint8Array(await jpegBlob.arrayBuffer());
  const encoder = new TextEncoder();
  const stream = `q\n${width} 0 0 ${height} 0 0 cm\n/Im0 Do\nQ`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`,
    { head: `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`, data: bytes, tail: "\nendstream" },
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
  ];
  const parts = [];
  const offsets = [0];
  let cursor = 0;
  const push = (text) => {
    const chunk = encoder.encode(text);
    parts.push(chunk);
    cursor += chunk.byteLength;
  };
  push("%PDF-1.4\n");
  objects.forEach((obj, i) => {
    offsets.push(cursor);
    push(`${i + 1} 0 obj\n`);
    if (typeof obj === "string") push(obj);
    else {
      push(obj.head);
      parts.push(obj.data);
      cursor += obj.data.byteLength;
      push(obj.tail);
    }
    push("\nendobj\n");
  });
  const xref = cursor;
  push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  offsets.slice(1).forEach((offset) => push(`${String(offset).padStart(10, "0")} 00000 n \n`));
  push(`trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}

function csvToJson(csv) {
  const lines = csv.trim().split(/\r?\n/).map((line) => line.split(","));
  const headers = lines.shift() || [];
  return lines.map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] || ""])));
}

function csvToHtmlTable(csv) {
  const rows = csv.trim().split(/\r?\n/).map((line) => line.split(","));
  return `<table>${rows.map((row, index) => `<tr>${row.map((cell) => `<${index ? "td" : "th"}>${escapeHtml(cell)}</${index ? "td" : "th"}>`).join("")}</tr>`).join("")}</table>`;
}

function jsonToCsv(rows) {
  const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  return [headers.join(","), ...rows.map((row) => headers.map((header) => JSON.stringify(row[header] || "")).join(","))].join("\n");
}

function xmlToJson(xml) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const walk = (node) => node.children.length ? Object.fromEntries([...node.children].map((child) => [child.nodeName, walk(child)])) : node.textContent.trim();
  return { [doc.documentElement.nodeName]: walk(doc.documentElement) };
}

function jsonToXml(value, root = "root") {
  if (Array.isArray(value)) return value.map((item) => jsonToXml(item, "item")).join("");
  if (value && typeof value === "object") return `<${root}>${Object.entries(value).map(([key, child]) => jsonToXml(child, key.replace(/[^a-z0-9_-]/gi, "_"))).join("")}</${root}>`;
  return `<${root}>${escapeHtml(String(value ?? ""))}</${root}>`;
}

function makeTextBlob(text, originalName, ext, type = "text/plain") {
  return { blob: new Blob([text], { type }), name: rename(originalName, ext) };
}

function convertCase(text, mode) {
  if (mode === "upper") return text.toUpperCase();
  if (mode === "lower") return text.toLowerCase();
  if (mode === "slug") return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (mode === "title") return text.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
  return text.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (char) => char.toUpperCase());
}

function removeDuplicateLines(text) {
  const seen = new Set();
  const ignoreCase = $("#dedupeCase")?.checked;
  const trim = $("#dedupeTrim")?.checked;
  const unique = [];
  text.split(/\r?\n/).forEach((line) => {
    const value = trim ? line.trim() : line;
    const key = ignoreCase ? value.toLowerCase() : value;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(value);
    }
  });
  const output = unique.join("\n");
  return { text: output, download: { content: output, name: "formatnest-unique-lines.txt" }, status: `Removed ${Math.max(0, text.split(/\r?\n/).length - unique.length)} duplicate line(s).` };
}

function loremIpsumTool() {
  const paragraphs = Math.min(20, Math.max(1, Number($("#loremParagraphs")?.value) || 3));
  const sentences = Math.min(12, Math.max(1, Number($("#loremSentences")?.value) || 4));
  const source = [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "Praesent vitae nibh at augue facilisis aliquet.",
    "Integer posuere turpis vel orci posuere, vitae suscipit lectus tincidunt.",
    "Donec non justo sed erat gravida bibendum.",
    "Curabitur commodo sem a massa dictum, id posuere mauris gravida.",
    "Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae."
  ];
  const text = Array.from({ length: paragraphs }, (_, p) => Array.from({ length: sentences }, (_, s) => source[(p + s) % source.length]).join(" ")).join("\n\n");
  return { text, download: { content: text, name: "formatnest-lorem-ipsum.txt" }, status: "Lorem ipsum generated." };
}

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function romanNumeralTool(input) {
  const mode = $("#romanMode")?.value;
  if (mode === "fromRoman") {
    const value = romanToNumber(input);
    return { text: String(value), status: "Roman numeral converted to number." };
  }
  const value = Math.min(3999, Math.max(1, Number(input) || 1));
  return { text: numberToRoman(value), status: "Number converted to Roman numeral." };
}

function numberToRoman(number) {
  const map = [["M", 1000], ["CM", 900], ["D", 500], ["CD", 400], ["C", 100], ["XC", 90], ["L", 50], ["XL", 40], ["X", 10], ["IX", 9], ["V", 5], ["IV", 4], ["I", 1]];
  let result = "";
  for (const [roman, value] of map) {
    while (number >= value) {
      result += roman;
      number -= value;
    }
  }
  return result;
}

function romanToNumber(input) {
  const map = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  return input.toUpperCase().split("").reduce((sum, char, index, arr) => sum + (map[char] < map[arr[index + 1]] ? -map[char] : map[char] || 0), 0);
}

function numberBaseTool(input) {
  const base = Number($("#numberBase")?.value) || 10;
  const number = parseInt(String(input).trim(), base);
  if (Number.isNaN(number)) throw new Error("Enter a valid value for the selected base.");
  return { text: `Decimal: ${number}\nBinary: ${number.toString(2)}\nHex: ${number.toString(16).toUpperCase()}`, status: "Number bases converted." };
}

function generatePassword(length, symbols) {
  const chars = `ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789${symbols ? "!@#$%&*?" : ""}`;
  const values = new Uint32Array(length);
  crypto.getRandomValues(values);
  return Array.from(values, (value) => chars[value % chars.length]).join("");
}

async function digestText(text, algorithm) {
  const bytes = await crypto.subtle.digest(algorithm, new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function simpleHash(text) {
  const bytes = new TextEncoder().encode(text);
  return crc32(bytes).toString(16).padStart(8, "0");
}

function hexToRgb(hex) {
  const value = hex.replace("#", "").trim();
  const full = value.length === 3 ? value.split("").map((char) => char + char).join("") : value.padEnd(6, "0").slice(0, 6);
  const number = parseInt(full, 16);
  return { r: (number >> 16) & 255, g: (number >> 8) & 255, b: number & 255 };
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b].map((value) => Math.max(0, Math.min(255, Number(value) || 0)).toString(16).padStart(2, "0")).join("")}`;
}

function hexRgbTool(input) {
  const value = input.trim();
  const rgbMatch = value.match(/(\d+)[,\s]+(\d+)[,\s]+(\d+)/);
  if (rgbMatch) {
    const hex = rgbToHex(Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3]));
    return { text: `HEX: ${hex.toUpperCase()}\nRGB: rgb(${rgbMatch[1]}, ${rgbMatch[2]}, ${rgbMatch[3]})`, status: "RGB converted to HEX." };
  }
  const rgb = hexToRgb(value || "#087f8c");
  return { text: `HEX: ${(value || "#087f8c").toUpperCase()}\nRGB: rgb(${rgb.r}, ${rgb.g}, ${rgb.b})\nCSS: rgb(${rgb.r} ${rgb.g} ${rgb.b})`, status: "HEX converted to RGB." };
}

function paletteGeneratorTool() {
  const base = $("#colorPick")?.value || "#087f8c";
  const mode = $("#paletteMode")?.value || "analogous";
  const shifts = mode === "complementary" ? [0, 180, 210, 330, 30] : mode === "triadic" ? [0, 120, 240, 30, 210] : mode === "monochrome" ? [0, 0, 0, 0, 0] : [0, 25, -25, 50, -50];
  const colors = shifts.map((shift, index) => adjustHue(base, shift, mode === "monochrome" ? index * 0.12 - 0.2 : 0));
  return { text: colors.join("\n"), download: { content: colors.join("\n"), name: "formatnest-palette.txt" }, status: "Palette generated." };
}

function gradientGeneratorTool() {
  const start = $("#gradientStart")?.value || "#087f8c";
  const end = $("#gradientEnd")?.value || "#f26d5b";
  const angle = Number($("#gradientAngle")?.value) || 135;
  const css = `linear-gradient(${angle}deg, ${start}, ${end})`;
  return { text: `CSS:\nbackground: ${css};\n\nPreview colors:\n${start}\n${end}`, download: { content: `background: ${css};`, name: "formatnest-gradient.css", type: "text/css" }, status: "Gradient generated." };
}

function contrastCheckerTool() {
  const fg = hexToRgb($("#contrastText")?.value || "#15212f");
  const bg = hexToRgb($("#contrastBg")?.value || "#ffffff");
  const ratio = contrastRatio(fg, bg);
  return { text: `Contrast ratio: ${ratio.toFixed(2)}:1\nWCAG AA normal text: ${ratio >= 4.5 ? "Pass" : "Fail"}\nWCAG AA large text: ${ratio >= 3 ? "Pass" : "Fail"}\nWCAG AAA normal text: ${ratio >= 7 ? "Pass" : "Fail"}`, status: "Contrast checked." };
}

function adjustHue(hex, shift, lightAdjust = 0) {
  const { r, g, b } = hexToRgb(hex);
  let [h, s, l] = rgbToHsl(r, g, b);
  h = (h + shift + 360) % 360;
  l = Math.max(0.12, Math.min(0.9, l + lightAdjust));
  return hslToHex(h, s, l);
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}

function hslToHex(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return rgbToHex(Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)).toUpperCase();
}

function luminance({ r, g, b }) {
  const channel = (value) => {
    value /= 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(a, b) {
  const lighter = Math.max(luminance(a), luminance(b));
  const darker = Math.min(luminance(a), luminance(b));
  return (lighter + 0.05) / (darker + 0.05);
}


function simpleYamlToJson(text) {
  const result = {};
  text.split(/\r?\n/).forEach((line) => {
    const match = line.match(/^\s*([^:#]+):\s*(.*?)\s*$/);
    if (match) result[match[1].trim()] = parseYamlValue(match[2]);
  });
  return result;
}

function parseYamlValue(value) {
  if (value === "true") return true;
  if (value === "false") return false;
  if (value === "null") return null;
  if (value !== "" && !Number.isNaN(Number(value))) return Number(value);
  return value.replace(/^["']|["']$/g, "");
}

function jsonToYaml(value, indent = 0) {
  if (!value || typeof value !== "object") return `${value}`;
  return Object.entries(value).map(([key, child]) => {
    if (child && typeof child === "object") return `${" ".repeat(indent)}${key}:\n${jsonToYaml(child, indent + 2)}`;
    return `${" ".repeat(indent)}${key}: ${child}`;
  }).join("\n");
}

function textToPdfBlob(text) {
  const safeLines = String(text).replace(/\r/g, "").split("\n").flatMap((line) => line.match(/.{1,82}/g) || [""]);
  const pages = [];
  for (let i = 0; i < safeLines.length; i += 42) pages.push(safeLines.slice(i, i + 42));
  const objects = ["<< /Type /Catalog /Pages 2 0 R >>"];
  const pageRefs = [];
  const streams = [];
  pages.forEach((lines, pageIndex) => {
    const pageObj = 3 + pageIndex * 2;
    const streamObj = pageObj + 1;
    pageRefs.push(`${pageObj} 0 R`);
    const stream = `BT /F1 11 Tf 50 760 Td ${lines.map((line, index) => `${index ? "0 -16 Td " : ""}(${pdfEscape(line)}) Tj`).join(" ")} ET`;
    objects[pageObj - 1] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${3 + pages.length * 2} 0 R >> >> /Contents ${streamObj} 0 R >>`;
    streams.push([streamObj, `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`]);
  });
  objects[1] = `<< /Type /Pages /Kids [${pageRefs.join(" ")}] /Count ${pages.length} >>`;
  streams.forEach(([index, body]) => { objects[index - 1] = body; });
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  return buildPdf(objects);
}

function buildPdf(objects) {
  let content = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(new TextEncoder().encode(content).length);
    content += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = new TextEncoder().encode(content).length;
  content += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => { content += `${String(offset).padStart(10, "0")} 00000 n \n`; });
  content += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([content], { type: "application/pdf" });
}

function pdfEscape(text) {
  return String(text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function base64ToImage(input, ext) {
  const cleaned = input.trim();
  const match = cleaned.match(/^data:(.*?);base64,(.*)$/);
  const mime = match?.[1] || `image/${ext === "jpg" ? "jpeg" : ext}`;
  const raw = match?.[2] || cleaned;
  const bytes = Uint8Array.from(atob(raw), (char) => char.charCodeAt(0));
  return { text: `Image decoded: ${formatBytes(bytes.byteLength)}`, download: { content: bytes, name: `formatnest-image.${ext}`, type: mime } };
}

function invoiceHtml() {
  const number = escapeHtml($("#invoiceNumber")?.value || "INV-001");
  const client = escapeHtml($("#invoiceClient")?.value || "Client");
  const amount = escapeHtml($("#invoiceAmount")?.value || "0");
  const currency = escapeHtml($("#invoiceCurrency")?.value || "USD");
  const notes = escapeHtml($("#utilityInput")?.value || "Services");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${number}</title><style>body{font-family:Arial,sans-serif;padding:40px;color:#15212f}.box{max-width:760px;margin:auto;border:1px solid #d8e0e8;padding:28px}h1{margin:0 0 24px}.row{display:flex;justify-content:space-between;border-bottom:1px solid #e5e7eb;padding:12px 0}.total{font-size:28px;font-weight:700;color:#087f8c}</style></head><body><main class="box"><h1>Invoice ${number}</h1><div class="row"><strong>Client</strong><span>${client}</span></div><div class="row"><strong>Description</strong><span>${notes}</span></div><div class="row total"><strong>Total</strong><span>${currency} ${amount}</span></div></main></body></html>`;
}

function formatCsv(input) {
  return parseCsvRows(input).map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
}

function parseCsvRows(input) {
  return input.trim().split(/\r?\n/).map((line) => line.split(",").map((cell) => cell.trim()));
}

async function splitCsv(input, rowsPerFile) {
  const rows = input.trim().split(/\r?\n/);
  const header = rows.shift() || "";
  const results = [];
  for (let i = 0; i < rows.length; i += rowsPerFile) {
    results.push({ blob: new Blob([[header, ...rows.slice(i, i + rowsPerFile)].join("\n")], { type: "text/csv" }), name: `formatnest-csv-part-${results.length + 1}.csv` });
  }
  const zip = await createZip(results);
  return { text: `${results.length} CSV file(s) created.`, download: { content: await zip.arrayBuffer(), name: "formatnest-csv-split.zip", type: "application/zip" } };
}

function jsonToExcelHtml(value) {
  const rows = Array.isArray(value) ? value : [value];
  return csvToHtmlTable(jsonToCsv(rows));
}

async function excelToJsonUtility() {
  const file = $("#excelFile")?.files?.[0];
  if (!file) throw new Error("Upload an Excel or CSV file first.");
  const name = file.name.toLowerCase();
  if (name.endsWith(".csv")) {
    const {recordsFromCsv}=await import('/csv-data.mjs');
    const text = JSON.stringify(recordsFromCsv(await file.text()), null, 2);
    return { text, download: { content: text, name: "formatnest-excel.json", type: "application/json" } };
  }
  await loadXlsx();
  const workbook = window.XLSX.read(await file.arrayBuffer(), { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = window.XLSX.utils.sheet_to_json(sheet);
  const text = JSON.stringify(json, null, 2);
  return { text, download: { content: text, name: "formatnest-excel.json", type: "application/json" } };
}

function loadXlsx() {
  if (window.XLSX) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Could not load the Excel parser. Check your connection and try again."));
    document.head.appendChild(script);
  });
}

function formatCodeResult(text, name, type) {
  return { text, download: { content: text, name, type } };
}

function formatMarkup(input) {
  return input.replace(/></g, ">\n<").replace(/\n{2,}/g, "\n").trim();
}

function formatCss(input) {
  return input.replace(/\s*{\s*/g, " {\n  ").replace(/;\s*/g, ";\n  ").replace(/\s*}\s*/g, "\n}\n").trim();
}

function formatJavascript(input) {
  return input.replace(/;\s*/g, ";\n").replace(/{\s*/g, "{\n  ").replace(/}\s*/g, "\n}\n").trim();
}

function convertTimestamp(input) {
  const value = input.trim();
  const numeric = Number(value);
  const date = Number.isFinite(numeric) ? new Date((numeric > 9999999999 ? numeric : numeric * 1000)) : new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error("Enter a valid Unix timestamp or date.");
  return { text: `UTC: ${date.toISOString()}\nLocal: ${date.toLocaleString()}\nUnix seconds: ${Math.floor(date.getTime() / 1000)}\nUnix milliseconds: ${date.getTime()}` };
}

function readDateInput(id, fallback = new Date()) {
  const value = $(`#${id}`)?.value;
  const date = value ? new Date(`${value}T00:00:00`) : fallback;
  if (Number.isNaN(date.getTime())) throw new Error("Enter valid dates.");
  return date;
}

function dateDifferenceTool() {
  const start = readDateInput("dateStart");
  const end = readDateInput("dateEnd", new Date());
  const include = $("#includeEndDate")?.checked ? 1 : 0;
  const days = Math.abs(Math.round((end - start) / 86400000)) + include;
  const years = Math.floor(days / 365.2425);
  const months = Math.floor(days / 30.436875);
  return { text: `Days: ${days}\nWeeks: ${(days / 7).toFixed(2)}\nApprox months: ${months}\nApprox years: ${years}`, status: "Date difference calculated." };
}

function countdownTimerTool() {
  const value = $("#countdownTarget")?.value;
  if (!value) throw new Error("Choose a target date and time.");
  const target = new Date(value);
  const diff = target - new Date();
  const abs = Math.abs(diff);
  const days = Math.floor(abs / 86400000);
  const hours = Math.floor((abs % 86400000) / 3600000);
  const minutes = Math.floor((abs % 3600000) / 60000);
  const seconds = Math.floor((abs % 60000) / 1000);
  return { text: `${diff >= 0 ? "Time remaining" : "Time since target"}:\n${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds`, status: "Countdown calculated." };
}

function workingDaysTool() {
  const start = readDateInput("dateStart");
  const end = readDateInput("dateEnd", new Date());
  const excludeWeekends = $("#excludeWeekends")?.checked;
  const step = start <= end ? 1 : -1;
  let current = new Date(start);
  let days = 0;
  while ((step > 0 && current <= end) || (step < 0 && current >= end)) {
    const day = current.getDay();
    if (!excludeWeekends || (day !== 0 && day !== 6)) days += 1;
    current.setDate(current.getDate() + step);
  }
  return { text: `Working days: ${days}\nWeekend rule: ${excludeWeekends ? "Excluded Saturdays and Sundays" : "All calendar days counted"}`, status: "Working days calculated." };
}

async function lookupIp(ip) {
  const response = await fetch(`https://ipwho.is/${encodeURIComponent(ip || "")}`);
  const data = await response.json();
  return { text: JSON.stringify(data, null, 2) };
}

async function lookupDns(domain, type) {
  if (!domain) throw new Error("Enter a domain.");
  const response = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=${encodeURIComponent(type)}`);
  const data = await response.json();
  return { text: JSON.stringify(data, null, 2) };
}

async function lookupWhois(domain) {
  if (!domain) throw new Error("Enter a domain.");
  const response = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain.replace(/^https?:\/\//, "").split("/")[0])}`);
  const data = await response.json();
  return { text: JSON.stringify(data, null, 2) };
}

function randomChoice(items) {
  const list = items.filter(Boolean);
  if (!list.length) throw new Error("Enter at least one item.");
  return list[Math.floor(secureRandom() * list.length)];
}

function secureRandom() {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] / 2 ** 32;
}

function secureRandomInteger(min, max) {
  const range = max - min + 1;
  if (!Number.isInteger(min) || !Number.isInteger(max) || range < 1 || range > 2 ** 32) throw new Error("Choose a valid integer range.");
  const limit = Math.floor(2 ** 32 / range) * range;
  const array = new Uint32Array(1);
  do { crypto.getRandomValues(array); } while (array[0] >= limit);
  return min + array[0] % range;
}

function lines(text) {
  return text.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
}

function simpleResult(text, status = "Done.", visual = null) {
  return { text: String(text), visual, download: { content: String(text), name: "formatnest-result.txt" }, status };
}

function rollDiceUtility() {
  const sides = Number($("#diceSides")?.value) || 6;
  const count = Math.min(30, Math.max(1, Number($("#diceCount")?.value) || 1));
  const modifier = Number($("#diceMod")?.value) || 0;
  const rolls = Array.from({ length: count }, () => secureRandomInteger(1, sides));
  const total = rolls.reduce((sum, item) => sum + item, 0) + modifier;
  return simpleResult(`Rolls: ${rolls.join(", ")}\nModifier: ${modifier}\nTotal: ${total}`, "Dice rolled.", { type: "dice", title: `${count}D${sides}`, values: rolls.slice(0, 12), total, meta: modifier ? `Modifier ${modifier > 0 ? "+" : ""}${modifier}` : "Fresh roll" });
}

function randomNumberUtility() {
  const min = Number($("#randomMin")?.value) || 0;
  const max = Number($("#randomMax")?.value) || 100;
  const count = Math.min(200, Math.max(1, Number($("#randomCount")?.value) || 1));
  const low = Math.min(min, max);
  const high = Math.max(min, max);
  const unique = $("#randomUnique")?.checked;
  if (unique && count > high - low + 1) throw new Error("No repeats needs a larger range.");
  const values = [];
  while (values.length < count) {
    const value = Math.floor(secureRandom() * (high - low + 1)) + low;
    if (!unique || !values.includes(value)) values.push(value);
  }
  return simpleResult(values.join(count > 1 ? "\n" : ""), "Random number generated.", { type: "list", title: "Random number", values: values.slice(0, 20), meta: `${low} to ${high}` });
}

function rockPaperScissors() {
  const user = randomChoice(["Rock", "Paper", "Scissors"]);
  const computer = randomChoice(["Rock", "Paper", "Scissors"]);
  const beats = { Rock: "Scissors", Paper: "Rock", Scissors: "Paper" };
  const result = user === computer ? "Draw" : beats[user] === computer ? "You win" : "Computer wins";
  return simpleResult(`You: ${user}\nComputer: ${computer}\nResult: ${result}`, "Game played.", { type: "list", title: result, values: [`You: ${user}`, `Computer: ${computer}`], meta: "Rock Paper Scissors" });
}

const truths = {
  friendly: ["What made you smile today?", "What is a small goal you have this week?", "What song do you never skip?", "What is your comfort food?"],
  party: ["What is your funniest recent mistake?", "Who in the room knows you best?", "What is a harmless secret talent?", "What trend did you secretly like?"]
};
const dares = {
  friendly: ["Do your best movie trailer voice.", "Send someone a kind message.", "Draw a star with your eyes closed.", "Speak in rhyme for one minute."],
  party: ["Do a dramatic runway walk.", "Let the group choose your next song.", "Talk like a robot for two minutes.", "Make up a handshake with someone."]
};

function truthOrDare() {
  const mode = $("#partyMode")?.value || "mixed";
  const tone = $("#partyTone")?.value || "friendly";
  const type = mode === "mixed" ? randomChoice(["truth", "dare"]) : mode;
  const prompt = type === "truth" ? randomChoice(truths[tone]) : randomChoice(dares[tone]);
  return simpleResult(`${type.toUpperCase()}: ${prompt}`, "Prompt generated.", { type: "text", title: type.toUpperCase(), value: prompt, meta: `${tone} mode` });
}

const wouldYouRatherQuestions = [
  "Would you rather travel to the past or the future?",
  "Would you rather always be early or always be exactly on time?",
  "Would you rather speak every language or play every instrument?",
  "Would you rather live near the mountains or near the ocean?",
  "Would you rather have unlimited books or unlimited movies?",
  "Would you rather be famous for a day or anonymous forever?"
];

const countries = [
  ["US", "United States", "Washington, D.C.", "North America"], ["PK", "Pakistan", "Islamabad", "Asia"], ["GB", "United Kingdom", "London", "Europe"],
  ["CA", "Canada", "Ottawa", "North America"], ["AU", "Australia", "Canberra", "Oceania"], ["DE", "Germany", "Berlin", "Europe"],
  ["FR", "France", "Paris", "Europe"], ["JP", "Japan", "Tokyo", "Asia"], ["BR", "Brazil", "Brasilia", "South America"],
  ["IN", "India", "New Delhi", "Asia"], ["AE", "United Arab Emirates", "Abu Dhabi", "Asia"], ["SA", "Saudi Arabia", "Riyadh", "Asia"],
  ["TR", "Turkey", "Ankara", "Asia/Europe"], ["IT", "Italy", "Rome", "Europe"], ["ES", "Spain", "Madrid", "Europe"],
  ["MX", "Mexico", "Mexico City", "North America"], ["ZA", "South Africa", "Pretoria", "Africa"], ["EG", "Egypt", "Cairo", "Africa"],
  ["CN", "China", "Beijing", "Asia"], ["KR", "South Korea", "Seoul", "Asia"]
].map(([code, name, capital, region]) => ({ code, name, capital, region, flag: flagEmoji(code) }));

function flagEmoji(code) {
  return code.toUpperCase().replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));
}

function countryOptions() {
  return countries.map((country) => `<option value="${country.code}">${country.flag} ${country.name}</option>`).join("");
}

function countryResult(country) {
  const result=simpleResult(`${country.flag} ${country.name}\nCapital: ${country.capital}\nRegion: ${country.region}\nCountry code: ${country.code}`, "Country generated.", { type: "flag", title: "Country", flag: country.flag, value: country.name, meta: `${country.capital} · ${country.region}` });
  result.download.name="formatnest-country-flag.txt";
  return result;
}

function guessFlag() {
  const country = randomChoice(countries);
  const options = shuffle([country.name, ...shuffle(countries.filter((item) => item !== country)).slice(0, 3).map((item) => item.name)]);
  return simpleResult(`${country.flag}\nWhich country is this?\n\n${options.map((item, index) => `${index + 1}. ${item}`).join("\n")}\n\nAnswer: ${country.name}`, "Flag quiz generated.", { type: "flag", title: "Guess the flag", flag: country.flag, value: "Which country?", meta: options.join(" · ") });
}

function capitalQuiz() {
  const country = randomChoice(countries);
  const options = shuffle([country.capital, ...shuffle(countries.filter((item) => item !== country)).slice(0, 3).map((item) => item.capital)]);
  return simpleResult(`${country.name}: what is the capital?\n\n${options.map((item, index) => `${index + 1}. ${item}`).join("\n")}\n\nAnswer: ${country.capital}`, "Capital quiz generated.", { type: "list", title: country.name, values: options, meta: "Capital quiz" });
}

function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(secureRandom() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

const randomCities = ["Tokyo", "Lahore", "Dubai", "London", "Toronto", "Sydney", "Berlin", "Istanbul", "Cairo", "Seoul", "New York", "Barcelona", "Cape Town", "São Paulo", "Bangkok"];
const randomWords = ["spark", "orbit", "canvas", "signal", "velvet", "harbor", "pixel", "summit", "ripple", "lumen", "meadow", "anchor", "nova", "paper", "echo"];

function fancyText(input) {
  const maps = [
    ["bold", "𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇"],
    ["script", "𝒶𝒷𝒸𝒹𝑒𝒻𝑔𝒽𝒾𝒿𝓀𝓁𝓂𝓃𝑜𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏"],
    ["circle", "ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ"]
  ];
  const plain = "abcdefghijklmnopqrstuvwxyz";
  const output = maps.map(([name, chars]) => `${name}: ${input.toLowerCase().replace(/[a-z]/g, (char) => chars[plain.indexOf(char)] || char)}`).join("\n");
  return simpleResult(output, "Fancy text generated.");
}

function emojiTranslate(input) {
  const dictionary = { love: "❤️", happy: "😊", fire: "🔥", coffee: "☕", sun: "☀️", star: "⭐", money: "💸", idea: "💡", tools: "🛠️", travel: "✈️", food: "🍕", music: "🎵", win: "🏆" };
  const output = input.split(/\s+/).map((word) => `${word} ${dictionary[word.toLowerCase().replace(/[^a-z]/g, "")] || ""}`.trim()).join(" ");
  return simpleResult(output, "Emoji text generated.");
}

async function memeTextGenerator() {
  const file = $("#memeFile")?.files?.[0];
  if (!file) throw new Error("Upload an image first.");
  const image = await loadImage(file);
  const canvas = $("#memeCanvas") || document.createElement("canvas");
  canvas.width = 800;
  canvas.height = Math.round(800 * image.height / image.width);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  drawMemeText(ctx, $("#memeTop")?.value || "", canvas.width / 2, 52);
  drawMemeText(ctx, $("#memeBottom")?.value || "", canvas.width / 2, canvas.height - 28);
  const blob = await canvasToBlob(canvas, "image/png", 0.95);
  return { text: "Meme image generated.", download: { content: await blob.arrayBuffer(), name: "formatnest-meme.png", type: "image/png" }, status: "Meme generated." };
}

function drawMemeText(ctx, text, x, y) {
  ctx.font = "bold 46px Impact, Arial Black, sans-serif";
  ctx.textAlign = "center";
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#000";
  ctx.fillStyle = "#fff";
  ctx.strokeText(text.toUpperCase(), x, y);
  ctx.fillText(text.toUpperCase(), x, y);
}

function randomUsername() {
  const adjectives = ["bright", "cosmic", "quiet", "rapid", "golden", "neon", "clever", "fresh"];
  const nouns = ["pixel", "pilot", "maker", "orbit", "signal", "river", "spark", "format"];
  const username = `${randomChoice(adjectives)}_${randomChoice(nouns)}_${Math.floor(secureRandom() * 900 + 100)}`;
  return simpleResult(username, "Username generated.", { type: "text", title: "Username", value: username, meta: "Available idea to check" });
}

function randomBio() {
  const bios = ["Creating more than I consume.", "Small steps, clean work, good coffee.", "Learning in public and building useful things.", "Making the internet slightly easier to use.", "Here for ideas, tools, and better workflows."];
  const bio = randomChoice(bios);
  return simpleResult(bio, "Bio generated.", { type: "text", title: "Bio idea", value: bio, meta: "Social profile" });
}

function captionGenerator() {
  const topic = $("#captionTopic")?.value || "today";
  const tone = $("#captionTone")?.value || "friendly";
  const platform = $("#captionPlatform")?.value || "Instagram";
  const hooks = { friendly: "A little moment worth sharing", funny: "Plot twist", professional: "A quick update", inspirational: "Progress starts with one step" };
  const text = `${hooks[tone] || hooks.friendly}: ${topic}.\n\n${platform} caption idea:\n${captionSentence(topic, tone)}\n\n#${topic.toLowerCase().replace(/[^a-z0-9]+/g, "")} #Wattcrunch #OnlineTools`;
  return simpleResult(text, "Caption generated.", { type: "caption", title: `${platform} · ${tone}`, value: hooks[tone] || hooks.friendly, meta: captionSentence(topic, tone) });
}

function captionSentence(topic, tone) {
  if (tone === "funny") return `I came for ${topic}, stayed for the chaos.`;
  if (tone === "professional") return `Sharing a focused look at ${topic} and the small details that make it work.`;
  if (tone === "inspirational") return `${topic} is proof that small consistent moves can become something meaningful.`;
  return `Enjoying ${topic} and keeping the day moving.`;
}

function randomTeams(input, count) {
  const people = shuffle(lines(input));
  if (people.length < count) throw new Error("Enter at least as many names as teams.");
  const teams = Array.from({ length: count }, () => []);
  people.forEach((person, index) => teams[index % count].push(person));
  return simpleResult(teams.map((team, index) => `Team ${index + 1}: ${team.join(", ")}`).join("\n"), "Teams generated.", { type: "list", title: "Teams", values: teams.map((team, index) => `Team ${index + 1}: ${team.join(", ")}`), meta: `${people.length} names split into ${count} teams` });
}

function randomColor() {
  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const hex = `#${[...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  return simpleResult(`${hex}\nRGB: ${bytes[0]}, ${bytes[1]}, ${bytes[2]}`, "Color generated.", { type: "color", title: "Random color", value: hex.toUpperCase(), color: hex, meta: `RGB ${bytes[0]}, ${bytes[1]}, ${bytes[2]}` });
}

function randomDate() {
  const start = $("#dateStart")?.value ? new Date(`${$("#dateStart").value}T00:00:00`) : new Date(2000, 0, 1);
  const end = $("#dateEnd")?.value ? new Date(`${$("#dateEnd").value}T00:00:00`) : new Date();
  const min = Math.min(start.getTime(), end.getTime());
  const max = Math.max(start.getTime(), end.getTime());
  const date = new Date(min + secureRandom() * (max - min));
  return simpleResult(date.toDateString(), "Date generated.", { type: "text", title: "Random date", value: date.toDateString(), meta: date.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" }) });
}

function passphraseGenerator() {
  const words = Array.from({ length: 4 }, () => randomChoice(randomWords));
  const phrase = `${words.join("-")}-${Math.floor(secureRandom() * 90 + 10)}`;
  return simpleResult(phrase, "Passphrase generated.", { type: "text", title: "Passphrase", value: phrase, meta: "Memorable password idea" });
}

function lotteryNumbers() {
  const values = shuffle(Array.from({ length: 49 }, (_, index) => index + 1)).slice(0, 6).sort((a, b) => a - b);
  return simpleResult(values.join(" - "), "Lottery numbers generated.", { type: "list", title: "Lottery pick", values, meta: "6 numbers from 1 to 49" });
}

function bingoNumber() {
  const groups = [["B", 1, 15], ["I", 16, 30], ["N", 31, 45], ["G", 46, 60], ["O", 61, 75]];
  const [letter, min, max] = randomChoice(groups);
  const value = `${letter}-${Math.floor(secureRandom() * (max - min + 1)) + min}`;
  return simpleResult(value, "Bingo number generated.", { type: "coin", title: "Bingo call", value, meta: `${letter} range ${min}-${max}` });
}

function playingCard() {
  const rank = randomChoice(["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]);
  const suit = randomChoice(["Hearts", "Diamonds", "Clubs", "Spades"]);
  const suitMark = { Hearts: "♥", Diamonds: "♦", Clubs: "♣", Spades: "♠" }[suit];
  const card = `${rank} of ${suit}`;
  return simpleResult(card, "Card picked.", { type: "card", title: "Playing card", rank, suitMark, red: suit === "Hearts" || suit === "Diamonds", meta: card });
}

function shuffleList(input) {
  const values = shuffle(lines(input));
  return simpleResult(values.join("\n"), "List shuffled.", { type: "list", title: "Shuffled list", values: values.slice(0, 20), meta: `${values.length} items` });
}

function healthValues() {
  return {
    sex: $("#healthSex")?.value || "male",
    age: calculatorNumber('healthAge','Adult age',18,120),
    weight: calculatorNumber('weightKg','Weight',0.01,600),
    height: calculatorNumber('heightCm','Height',1,300),
    activity: $('#activityLevel')?calculatorNumber('activityLevel','Activity multiplier',1,3):1.2
  };
}

function bmiTool() {
  const units = $("#bmiUnits")?.value || "metric";
  const weight = units === "imperial"
    ? calculatorNumber('weightLb','Weight',0.01,1323) * 0.45359237
    : calculatorNumber('weightKg','Weight',0.01,600);
  const heightM = units === "imperial"
    ? ((calculatorNumber('heightFt','Height in feet',0,10) * 12 + calculatorNumber('heightIn','Additional inches',0,11.99)) * 0.0254)
    : calculatorNumber('heightCm','Height',1,300) / 100;
  if (!weight || !heightM) throw new Error("Enter weight and height.");
  const bmi = weight / (heightM * heightM);
  const category = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy range" : bmi < 30 ? "Overweight" : "Obesity range";
  const minHealthyKg = 18.5 * heightM * heightM;
  const maxHealthyKg = 24.9 * heightM * heightM;
  const range = units === "imperial"
    ? `${(minHealthyKg / 0.45359237).toFixed(1)} - ${(maxHealthyKg / 0.45359237).toFixed(1)} lb`
    : `${minHealthyKg.toFixed(1)} - ${maxHealthyKg.toFixed(1)} kg`;
  return { text: `BMI: ${bmi.toFixed(1)}\nCategory: ${category}\nHealthy weight range for this height: ${range}\n\nNote: BMI is a simple screening estimate and does not measure body fat directly.`, status: "BMI calculated. This is an estimate, not medical advice." };
}

function bmrValue({ sex, age, weight, height }) {
  return 10 * weight + 6.25 * height - 5 * age + (sex === "male" ? 5 : -161);
}

function bmrTool() {
  const values = healthValues();
  const bmr = bmrValue(values);
  return { text: `BMR: ${Math.round(bmr)} calories/day\nFormula: Mifflin-St Jeor estimate`, status: "BMR calculated." };
}

function tdeeTool() {
  const values = healthValues();
  const bmr = bmrValue(values);
  const tdee = bmr * values.activity;
  return { text: `BMR: ${Math.round(bmr)} calories/day\nTDEE: ${Math.round(tdee)} calories/day`, status: "TDEE calculated." };
}

function macroTool() {
  const values = healthValues();
  const goal = $("#macroGoal")?.value || "maintain";
  const tdee = bmrValue(values) * values.activity;
  const calories = goal === "cut" ? tdee - 500 : goal === "bulk" ? tdee + 300 : tdee;
  const protein = values.weight * 1.8;
  const fat = values.weight * 0.8;
  const carbs = Math.max(0, (calories - protein * 4 - fat * 9) / 4);
  return { text: `Target calories: ${Math.round(calories)} / day\nProtein: ${Math.round(protein)} g\nFat: ${Math.round(fat)} g\nCarbs: ${Math.round(carbs)} g`, status: "Calories and macros estimated." };
}

function bodyFatTool() {
  const sex = $("#healthSex")?.value || "male";
  const height = Number($("#heightCm")?.value) || 175;
  const neck = Number($("#neckCm")?.value) || 38;
  const waist = Number($("#waistCm")?.value) || 85;
  const hip = Number($("#hipCm")?.value) || 95;
  const log10 = Math.log10;
  const bodyFat = sex === "male"
    ? 495 / (1.0324 - 0.19077 * log10(waist - neck) + 0.15456 * log10(height)) - 450
    : 495 / (1.29579 - 0.35004 * log10(waist + hip - neck) + 0.221 * log10(height)) - 450;
  return { text: `Estimated body fat: ${bodyFat.toFixed(1)}%\nMethod: US Navy circumference estimate`, status: "Body fat estimated." };
}

function idealWeightTool() {
  const sex = $("#healthSex")?.value || "male";
  const heightCm = Number($("#heightCm")?.value) || 175;
  const inchesOver5ft = Math.max(0, heightCm / 2.54 - 60);
  const devine = (sex === "male" ? 50 : 45.5) + 2.3 * inchesOver5ft;
  const hamwi = (sex === "male" ? 48 : 45.5) + 2.7 * inchesOver5ft;
  return { text: `Devine estimate: ${devine.toFixed(1)} kg\nHamwi estimate: ${hamwi.toFixed(1)} kg\nHealthy BMI range: ${(18.5 * (heightCm / 100) ** 2).toFixed(1)} - ${(24.9 * (heightCm / 100) ** 2).toFixed(1)} kg`, status: "Ideal weight estimated." };
}

function pregnancyDueDateTool() {
  const start = readDateInput("periodStart");
  const cycle = Number($("#cycleLength")?.value) || 28;
  const due = new Date(start);
  due.setDate(due.getDate() + 280 + (cycle - 28));
  return { text: `Estimated due date: ${due.toLocaleDateString()}\nBased on last menstrual period and ${cycle}-day cycle.`, status: "Due date estimated." };
}

function ovulationTool() {
  const start = readDateInput("periodStart");
  const cycle = Number($("#cycleLength")?.value) || 28;
  const ovulation = new Date(start);
  ovulation.setDate(ovulation.getDate() + cycle - 14);
  const fertileStart = new Date(ovulation);
  fertileStart.setDate(fertileStart.getDate() - 5);
  return { text: `Estimated ovulation: ${ovulation.toLocaleDateString()}\nEstimated fertile window: ${fertileStart.toLocaleDateString()} - ${ovulation.toLocaleDateString()}`, status: "Ovulation window estimated." };
}

async function drawQrCode(text) {
  const canvas = $("#utilityCanvas");
  const value = text.trim() || "https://wattcrunch.tech/";
  const width = Math.max(160, Math.min(1200, Number($("#qrSize")?.value) || 320));
  const color = { dark: $("#qrForeground")?.value || "#0f766e", light: $("#qrBackground")?.value || "#ffffff" };
  await loadQrCodeLibrary().catch(() => null);
  if (!canvas) throw new Error("QR preview canvas is missing. Refresh the page and try again.");
  canvas.width = width;
  canvas.height = width;
  if (!window.QRCode?.toCanvas) return drawQrServerFallback(value, width, color);
  await window.QRCode.toCanvas(canvas, value, { width, margin: 2, color, errorCorrectionLevel: "M" });
  const svg = await window.QRCode.toString(value, { type: "svg", width, margin: 2, color, errorCorrectionLevel: "M" });
  const pngUrl = canvas.toDataURL("image/png");
  const form = $("#exactToolForm");
  form.querySelector(".qr-downloads")?.remove();
  const actions = document.createElement("div");
  actions.className = "qr-downloads";
  actions.innerHTML = `<a class="mini-button" href="${pngUrl}" download="formatnest-qr.png">Download PNG</a>`;
  form.querySelector(".tool-actions")?.before(actions);
  return { text: `Scannable QR generated for:\n${value}\n\nUse Download PNG or Download for SVG.`, svg };
}

function drawQrServerFallback(value, width, color) {
  const canvas = $("#utilityCanvas");
  const ctx = canvas.getContext("2d");
  const encoded = encodeURIComponent(value);
  const dark = encodeURIComponent((color.dark || "#000000").replace("#", ""));
  const light = encodeURIComponent((color.light || "#ffffff").replace("#", ""));
  const url = `https://api.qrserver.com/v1/create-qr-code/?size=${width}x${width}&color=${dark}&bgcolor=${light}&data=${encoded}`;
  ctx.fillStyle = color.light || "#fff";
  ctx.fillRect(0, 0, width, width);
  ctx.fillStyle = color.dark || "#087f8c";
  ctx.font = `${Math.max(14, Math.round(width / 18))}px sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText("QR preview loading", width / 2, width / 2);
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.onload = () => ctx.drawImage(image, 0, 0, width, width);
  image.src = url;
  const form = $("#exactToolForm");
  form.querySelector(".qr-downloads")?.remove();
  const actions = document.createElement("div");
  actions.className = "qr-downloads";
  actions.innerHTML = `<a class="mini-button" href="${url}" target="_blank" rel="noopener">Open QR image</a>`;
  form.querySelector(".tool-actions")?.before(actions);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${width}" viewBox="0 0 ${width} ${width}"><rect width="100%" height="100%" fill="${escapeHtml(color.light || "#fff")}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${escapeHtml(color.dark || "#087f8c")}" font-family="Arial" font-size="16">Open QR image link</text></svg>`;
  return { text: `Scannable QR generated for:\n${value}\n\nFallback image link:\n${url}`, svg };
}

function loadQrCodeLibrary() {
  if (window.QRCode?.toCanvas) return Promise.resolve();
  const sources = [
    "https://cdn.jsdelivr.net/npm/qrcode@1.5.4/build/qrcode.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/qrcode/1.5.4/qrcode.min.js",
    "https://unpkg.com/qrcode@1.5.4/build/qrcode.min.js"
  ];
  return new Promise((resolve, reject) => {
    const existing = document.querySelector("script[data-formatnest-qrcode]");
    if (existing) {
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }
    let index = 0;
    const loadNext = () => {
      if (index >= sources.length) return reject(new Error("Could not load the QR generator library."));
      const script = document.createElement("script");
      script.src = sources[index++];
      script.async = true;
      script.dataset.formatnestQrcode = "true";
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        loadNext();
      };
      document.head.appendChild(script);
    };
    loadNext();
  });
}

async function readQrFromUpload() {
  const file = $("#qrReadFile")?.files?.[0];
  if (!file) throw new Error("Upload a QR code image first.");
  const image = await loadImage(file);
  if ("BarcodeDetector" in window) {
    try {
      const detector = new BarcodeDetector({ formats: ["qr_code"] });
      const codes = await detector.detect(image);
      if (codes.length) return codes.map((code) => code.rawValue).join("\n");
    } catch {
      // Fall through to jsQR for browsers with partial BarcodeDetector support.
    }
  }
  await loadJsQr();
  const canvas = $("#qrReadCanvas") || document.createElement("canvas");
  const maxSize = 1200;
  const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const code = window.jsQR?.(pixels.data, pixels.width, pixels.height, { inversionAttempts: "attemptBoth" });
  if (!code?.data) throw new Error("No QR code was detected in this image. Try a clearer, uncropped QR image.");
  return code.data;
}

function loadJsQr() {
  if (window.jsQR) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector("script[data-formatnest-jsqr]");
    if (existing) {
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js";
    script.async = true;
    script.dataset.formatnestJsqr = "true";
    script.onload = resolve;
    script.onerror = () => reject(new Error("Could not load the QR decoder. Check your connection and try again."));
    document.head.appendChild(script);
  });
}

function rename(filename, extension) {
  return `${filename.replace(/\.[^.]+$/, "")}.${extension}`;
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function write16(view, offset, value) {
  view.setUint16(offset, value, true);
}

function write32(view, offset, value) {
  view.setUint32(offset, value, true);
}

function zipDateParts(date = new Date()) {
  return {
    time: (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
    day: ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()
  };
}

async function createZip(results) {
  const encoder = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  const { time, day } = zipDateParts();
  for (const result of results) {
    const nameBytes = encoder.encode(result.name);
    const data = new Uint8Array(await result.blob.arrayBuffer());
    const crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(local.buffer);
    write32(localView, 0, 0x04034b50);
    write16(localView, 4, 20);
    write16(localView, 10, time);
    write16(localView, 12, day);
    write32(localView, 14, crc);
    write32(localView, 18, data.length);
    write32(localView, 22, data.length);
    write16(localView, 26, nameBytes.length);
    local.set(nameBytes, 30);
    parts.push(local, data);
    const headerOffset = offset;
    offset += local.length + data.length;

    const item = new Uint8Array(46 + nameBytes.length);
    const itemView = new DataView(item.buffer);
    write32(itemView, 0, 0x02014b50);
    write16(itemView, 4, 20);
    write16(itemView, 6, 20);
    write16(itemView, 12, time);
    write16(itemView, 14, day);
    write32(itemView, 16, crc);
    write32(itemView, 20, data.length);
    write32(itemView, 24, data.length);
    write16(itemView, 28, nameBytes.length);
    write32(itemView, 42, headerOffset);
    item.set(nameBytes, 46);
    central.push(item);
  }
  const centralOffset = offset;
  central.forEach((entry) => {
    parts.push(entry);
    offset += entry.length;
  });
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  write32(endView, 0, 0x06054b50);
  write16(endView, 8, results.length);
  write16(endView, 10, results.length);
  write32(endView, 12, offset - centralOffset);
  write32(endView, 16, centralOffset);
  parts.push(end);
  return new Blob(parts, { type: "application/zip" });
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

function formatNumber(value, maximumFractionDigits = 6) {
  return Number(value).toLocaleString(undefined, { maximumFractionDigits });
}

// ── Ratings widget ────────────────────────────────────────────────────────────
function initRatingWidget() {
  const panel = document.getElementById("exactToolForm");
  if (!panel || !slug) return;

  // Load existing average and inject display
  fetch(`${API_BASE}/ratings/${encodeURIComponent(slug)}`)
    .then(r => r.json())
    .then(data => {
      if (data.count >= 3) {
        const bar = document.querySelector(".trust-bar");
        if (bar) {
          const ratingEl = bar.querySelector(".star-rating");
          if (ratingEl) {
            ratingEl.querySelector(".rating-score") && (ratingEl.querySelector(".rating-score").textContent = data.average);
            const countEl = ratingEl.querySelector(".count");
            if (countEl) countEl.textContent = `(${data.count.toLocaleString()} ratings)`;
          }
        }
      }
    }).catch(() => {});
}

function showRatingWidget() {
  if (!slug) return;
  const existing = document.getElementById("ratingWidget");
  if (existing) return;

  const widget = document.createElement("div");
  widget.id = "ratingWidget";
  widget.className = "rating-widget";
  widget.innerHTML = `
    <p class="rating-prompt">How would you rate this tool?</p>
    <div class="rating-stars" role="group" aria-label="Rate this tool">
      ${[1,2,3,4,5].map(n => `<button type="button" class="rating-star" data-score="${n}" aria-label="${n} star">★</button>`).join("")}
    </div>
    <p class="rating-thanks" hidden>Thanks for your feedback! 🙏</p>
  `;

  const panel = document.getElementById("exactToolForm");
  if (panel) panel.appendChild(widget);

  let submitted = false;
  widget.querySelectorAll(".rating-star").forEach(btn => {
    btn.addEventListener("mouseenter", () => {
      const score = parseInt(btn.dataset.score);
      widget.querySelectorAll(".rating-star").forEach((s, i) => s.classList.toggle("active", i < score));
    });
    btn.addEventListener("mouseleave", () => {
      widget.querySelectorAll(".rating-star").forEach(s => s.classList.remove("active"));
    });
    btn.addEventListener("click", async () => {
      if (submitted) return;
      submitted = true;
      const score = parseInt(btn.dataset.score);
      widget.querySelectorAll(".rating-star").forEach((s, i) => {
        s.classList.toggle("selected", i < score);
        s.disabled = true;
      });
      widget.querySelector(".rating-thanks").hidden = false;
      widget.querySelector(".rating-prompt").hidden = true;
      await fetch(`${API_BASE}/ratings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool: slug, score }),
      }).catch(() => {});
      // also record conversion stat
      await fetch(`${API_BASE}/stats/conversion?tool=${encodeURIComponent(slug)}`, { method: "POST" }).catch(() => {});
    });
  });
}

if (panel) {
  if (fileRoutes[slug]) setupFileTool(fileRoutes[slug]);
  else if (exchangeRoutes[slug]) setupExchangeTool(exchangeRoutes[slug]);
  else if (["celsius-to-fahrenheit", "time-zone-converter", "age-calculator", "loan-emi-calculator", "percentage-calculator", "screen-dpi-calculator"].includes(slug)) setupSpecialTool();
  else if (backendRoutes[slug]) setupBackendTool(backendRoutes[slug]);
  else if (utilityRoutes.has(slug)) setupUtilityTool(slug);
  else setStatus(`${title} is ready. Upload a file to begin.`);
  renderExactToolHistory();
  initRatingWidget();
  const workflowKey=new URLSearchParams(location.hash.slice(1)).get("workflow");
  if(workflowKey) import("./workflow-store.mjs").then(async({consumeFile})=>{const file=await consumeFile(workflowKey);if(!file)throw new Error("Saved workflow expired. Choose your file again.");const input=$("#toolFile");if(!input)throw new Error("This tool cannot receive files.");const transfer=new DataTransfer();transfer.items.add(file);input.files=transfer.files;input.dispatchEvent(new Event("change",{bubbles:true}));history.replaceState(null,"",location.pathname+location.search);}).catch(error=>setStatus(error.message));
}
