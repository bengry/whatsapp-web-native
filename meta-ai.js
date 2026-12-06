// "Show Meta AI" on the options page (default: on). When off, styles/meta-ai.css hides it.

function applyShowMetaAI(show) {
  document.documentElement.toggleAttribute("data-hide-meta-ai", !show);
}

chrome.storage.sync.get({ showMetaAI: true }, ({ showMetaAI }) => applyShowMetaAI(showMetaAI));
chrome.storage.onChanged.addListener((changes) => {
  if (changes.showMetaAI) applyShowMetaAI(changes.showMetaAI.newValue);
});
