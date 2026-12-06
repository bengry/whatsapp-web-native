const select = document.getElementById("dateLocale");
const sample = new Date(2026, 10, 8);

// Show what "Browser default" means here, e.g. "Browser default (08/11/2026)".
select.options[0].text += ` (${sample.toLocaleDateString(navigator.language)})`;

chrome.storage.sync.get({ dateLocale: "" }, ({ dateLocale }) => {
  select.value = dateLocale;
});
select.addEventListener("change", () => chrome.storage.sync.set({ dateLocale: select.value }));

const showMetaAI = document.getElementById("showMetaAI");
chrome.storage.sync.get({ showMetaAI: true }, (items) => {
  showMetaAI.checked = items.showMetaAI;
});
showMetaAI.addEventListener("change", () => chrome.storage.sync.set({ showMetaAI: showMetaAI.checked }));
