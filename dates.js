// WhatsApp Web writes dates as M/D/YYYY for every English user, whatever the browser
// locale. Rewrite every date label on the page in the locale picked on the options page
// (default: the browser's).
//
// No per-place selectors: WhatsApp shows dates in the chat list, day dividers, search,
// message info, media panels and more. A MutationObserver checks each changed leaf
// element instead, so a new place works without a selector update.
//
// Fail open: a label that is not an exact M/D/YYYY date keeps WhatsApp's text.

const US_DATE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
// Text the user typed (message bubbles, previews, the compose box) is never a label.
const NOT_A_LABEL = `${SELECTORS.messageText}, ${SELECTORS.messageBody}, [contenteditable="true"]`;
// label -> { date, text } we wrote, so a locale change can re-format without re-parsing.
const rewritten = new WeakMap();

let dateFormatter = null;

function parseUsDate(text) {
  const match = US_DATE.exec(text);
  if (!match) return null;
  const [month, day, year] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);
  return date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

function localizeDate(label) {
  if (label.firstElementChild) return;
  const previous = rewritten.get(label);
  const date = previous?.text === label.textContent ? previous.date : parseUsDate(label.textContent);
  if (!date || label.closest(NOT_A_LABEL)) return;
  const text = dateFormatter.format(date);
  rewritten.set(label, { date, text });
  if (label.textContent !== text) label.textContent = text;
}

function localizeTree(root) {
  localizeDate(root);
  root.querySelectorAll("span").forEach(localizeDate);
}

function onMutations(mutations) {
  for (const mutation of mutations) {
    if (mutation.type === "characterData") {
      if (mutation.target.parentElement) localizeDate(mutation.target.parentElement);
      continue;
    }
    if (mutation.target instanceof Element) localizeDate(mutation.target);
    for (const node of mutation.addedNodes) {
      if (node instanceof Element) localizeTree(node);
    }
  }
}

function setDateLocale(locale) {
  dateFormatter = new Intl.DateTimeFormat(locale || navigator.language, {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  });
  localizeTree(document.body);
}

// Other WhatsApp languages can put the day first, so M/D/YYYY holds only for English.
if (document.documentElement.lang.startsWith("en")) {
  chrome.storage.sync.get({ dateLocale: "" }, ({ dateLocale }) => {
    setDateLocale(dateLocale);
    new MutationObserver(onMutations).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  });
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.dateLocale) setDateLocale(changes.dateLocale.newValue);
  });
}
