// WhatsApp Web writes dates as M/D/YYYY for every English user, whatever the browser
// locale. Rewrite the date labels in the chat list and in the open chat in the locale
// picked on the options page (default: the browser's).
//
// Fail open: a label that is not an exact M/D/YYYY date keeps WhatsApp's text.

const US_DATE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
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
  const previous = rewritten.get(label);
  const date = previous?.text === label.textContent ? previous.date : parseUsDate(label.textContent);
  if (!date) return;
  const text = dateFormatter.format(date);
  rewritten.set(label, { date, text });
  if (label.textContent !== text) label.textContent = text;
}

function localizeAllDates() {
  document.querySelectorAll(SELECTORS.dateLabel).forEach(localizeDate);
}

function setDateLocale(locale) {
  dateFormatter = new Intl.DateTimeFormat(locale || navigator.language, {
    day: "numeric",
    month: "numeric",
    year: "numeric",
  });
  localizeAllDates();
}

// Other WhatsApp languages can put the day first, so M/D/YYYY holds only for English.
if (document.documentElement.lang.startsWith("en")) {
  chrome.storage.sync.get({ dateLocale: "" }, ({ dateLocale }) => {
    setDateLocale(dateLocale);
    new MutationObserver(localizeAllDates).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  });
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.dateLocale) setDateLocale(changes.dateLocale.newValue);
  });
}
