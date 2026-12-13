import { slugify } from "./text-quality.mjs";
import { countText } from "./text-count.mjs";
import { formatJsonText } from "./json-text.mjs";
import { jsonToCsvLocal } from "./json-csv-local.mjs";
import { downloadBlob } from "./tabular-export.mjs";
import { setupAppearance } from "./appearance-ui.mjs";
import { decorateInterface } from "./vendor/workspace-icons.mjs";
import { createAnalytics } from "./analytics.mjs";
decorateInterface(document);
setupAppearance();
const data = JSON.parse(document.querySelector("#locale-data").textContent),
  u = data.ui,
  form = document.querySelector("#localizedTool");
let started = false,
  completed = false;
const telemetry = createAnalytics({ locale: data.locale, toolId: data.tool });
telemetry.setConsent(true);
const track = (name, extra = {}) =>
  name === "file_downloaded" ? undefined : telemetry.track(name, extra);
document.querySelector('.localized-consent')?.remove();
import("./performance-monitor.mjs")
  .then(({ monitorVitals }) => monitorVitals(track))
  .catch(() => {});
if (form) {
  const input = document.querySelector("#localizedInput"),
    output = document.querySelector("#localizedOutput"),
    status = document.querySelector("#localStatus"),
    copy = form.querySelector("[data-local-copy]"),
    download = form.querySelector("[data-local-download]"),
    number = new Intl.NumberFormat(data.locale);
  let value = "";
  function update() {
    value = "";
    status.textContent = u.ready;
    copy.disabled = download.disabled = true;
    output.value = "";
    for (const stat of form.querySelectorAll("[data-stat]"))
      stat.textContent = "0";
    if (!input.value.trim()) return;
    if (!started) {
      track("tool_started");
      started = true;
    }
    if (input.value.length > 200000) {
      status.textContent = u.tooLong;
      track("tool_failed", { error_type: "input_limit" });
      return;
    }
    try {
      if (data.tool === "word-counter") {
        const result = countText(input.value);
        for (const key of ["words", "characters", "withoutSpaces"]) {
          form.querySelector(`[data-stat="${key}"]`).textContent =
            number.format(result[key]);
        }
        value = ["words", "characters", "withoutSpaces"]
          .map((key) => u[key] + ": " + number.format(result[key]))
          .join("\n");
      } else if (data.tool === "json-to-csv")
        value = jsonToCsvLocal(input.value);
      else if (data.tool === "json-formatter-validator")
        value = formatJsonText(
          input.value,
          Number(document.querySelector("#localJSONStyle").value),
        );
      else
        value = slugify(input.value, {
          separator: document.querySelector("#localSeparator").value,
          unicode: document.querySelector("#localUnicode").checked,
        });
      if (!value) {
        status.textContent = u.invalid;
        return;
      }
      output.value = value;
      copy.disabled = download.disabled = false;
      status.textContent = u.done;
      if (!completed) {
        track("tool_completed");
        completed = true;
      }
    } catch {
      status.textContent =
        data.tool === "json-to-csv"
          ? u.csvError
          : data.tool === "json-formatter-validator"
            ? u.jsonError
            : u.invalid;
      track("tool_failed", { error_type: "invalid_input" });
    }
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    update();
  });
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  form.querySelector("[data-local-sample]").onclick = () => {
    input.value = data.sample;
    update();
    input.focus();
  };
  form.addEventListener("reset", () => {
    started = completed = false;
    input.value = "";
    output.value = "";
    value = "";
    queueMicrotask(update);
  });
  copy.onclick = async () => {
    if (!value) return (status.textContent = u.noResult);
    try {
      if (!navigator.clipboard?.writeText) throw new Error();
      await navigator.clipboard.writeText(value);
      status.textContent = u.copied;
      track("output_copied");
    } catch {
      status.textContent = u.copyError;
    }
  };
  download.onclick = () => {
    if (!value) return (status.textContent = u.noResult);
    const json = data.tool === "json-formatter-validator",
      csv = data.tool === "json-to-csv";
    downloadBlob(
      new Blob([csv ? "\uFEFF" : "", value], {
        type: csv
          ? "text/csv;charset=utf-8"
          : json
            ? "application/json"
            : "text/plain;charset=utf-8",
      }),
      data.tool + (csv ? ".csv" : json ? ".json" : ".txt"),
    );
    status.textContent = u.downloaded;
  };
  for (const control of form.querySelectorAll("[disabled]"))
    control.disabled = false;
  copy.disabled = download.disabled = true;
  import("./vendor/workspace-icons.mjs")
    .then(({ decorateControls }) => decorateControls(form))
    .catch(() => {});
}
if (document.querySelector("#localizedFileTool")) {
  const { mountLocalizedFiles } = await import("./localized-files.mjs");
  mountLocalizedFiles(data, track);
}
const search = document.querySelector("#localizedSearch");
if (search) {
  const cards = [...document.querySelectorAll(".localized-directory article")],
    normalize = (text) =>
      text
        .toLocaleLowerCase(data.locale)
        .normalize("NFD")
        .replace(/\p{M}/gu, "");
  search.addEventListener("input", () => {
    const query = normalize(search.value.trim());
    let visible = 0;
    for (const card of cards) {
      card.hidden = !normalize(card.textContent).includes(query);
      if (!card.hidden) visible++;
    }
    document.querySelector("#localizedSearchStatus").hidden = visible > 0;
  });
}
document.documentElement.dataset.localizedReady = "true";
