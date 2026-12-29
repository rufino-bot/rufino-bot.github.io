const TITLES = {
  pt: 'Gabriel Rufino, Desenvolvedor Fullstack .NET',
  en: 'Gabriel Rufino, Full Stack .NET Developer',
};

/**
 * Decide em que idioma o site abre.
 * @param {'pt'|'en'|null} urlLang      idioma do link (?lang=en), se houver
 * @param {'pt'|'en'|null} savedLang    última escolha feita no botão, se houver
 * @param {readonly string[]} browserLangs  idiomas do navegador, por preferência (ex.: ['en-US', 'pt-BR'])
 * @returns {'pt'|'en'}
 */
function pickLanguage(urlLang, savedLang, browserLangs) {
  const fromBrowser = browserLangs
    .map((tag) => tag.slice(0, 2).toLowerCase())
    .find((lang) => lang === 'pt' || lang === 'en');

  return urlLang ?? savedLang ?? fromBrowser ?? 'en';
}

function valid(lang) {
  return Object.hasOwn(TITLES, lang) ? lang : null;
}

function readSaved() {
  // Alguns navegadores bloqueiam o localStorage no modo privado
  try { return localStorage.getItem('lang'); } catch { return null; }
}

function show(lang) {
  document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR';
  document.title = TITLES[lang];
}

function choose(lang) {
  show(lang);
  try { localStorage.setItem('lang', lang); } catch { /* segue sem lembrar */ }

  // Mantém o endereço pronto para copiar no idioma atual
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);

  // O botão clicado sumiu com o outro idioma: leva o foco para o equivalente
  document.querySelector(`[data-cv="${lang}"] [data-set-lang]`).focus();
}

show(pickLanguage(
  valid(new URLSearchParams(location.search).get('lang')),
  valid(readSaved()),
  navigator.languages ?? [],
));

document.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.setLang) choose(button.dataset.setLang);
  if ('print' in button.dataset) window.print();
});
