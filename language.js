const storageKey = 'kontur-language';
const bindings = [];
for (const [selector, attribute, datasetKey] of [
  ['[data-en]', null, 'en'],
  ['[data-en-src]', 'src', 'enSrc'],
  ['[data-en-href]', 'href', 'enHref'],
  ['[data-en-alt]', 'alt', 'enAlt'],
  ['[data-en-aria]', 'aria-label', 'enAria'],
]) {
  for (const node of document.querySelectorAll(selector)) {
    const ru = attribute ? node.getAttribute(attribute) : node.textContent;
    bindings.push({node, attribute, ru, en: node.dataset[datasetKey]});
  }
}

const controls = Array.from(document.querySelectorAll('[data-language]'));

export function setLanguage(language) {
  const lang = language === 'en' ? 'en' : 'ru';
  document.documentElement.lang = lang;
  for (const binding of bindings) {
    const {node, attribute} = binding;
    if (attribute) node.setAttribute(attribute, binding[lang]);
    else node.textContent = binding[lang];
  }
  for (const button of controls) {
    button.setAttribute('aria-pressed', String(button.dataset.language === lang));
  }
  document.dispatchEvent(new Event('kontur-language-change'));
}

function readPreference() {
  try { return localStorage.getItem(storageKey); } catch { return 'ru'; }
}

for (const button of controls) {
  button.addEventListener('click', () => {
    const language = button.dataset.language;
    try { localStorage.setItem(storageKey, language); } catch {}
    setLanguage(language);
  });
}
window.addEventListener('storage', event => {
  if (event.key === storageKey || event.key === null) setLanguage(readPreference());
});
window.addEventListener('pageshow', () => setLanguage(readPreference()));
setLanguage(readPreference());
