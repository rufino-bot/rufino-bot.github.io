{
  // Quem pede menos movimento no sistema vê a página parada e completa
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still) document.documentElement.classList.add('motion');

  const TEXT = {
    pt: {
      start: 'Lote de 12 peças, tudo a iniciar',
      flow: 'Parte do lote avança, o resto espera',
      repair: 'Uma peça fora da medida volta para conserto na Solda',
      fixed: 'Consertada, ela volta para a expedição',
      end: 'Lote completo na expedição',
      pause: 'Pausar', resume: 'Continuar', replay: 'Rever',
    },
    en: {
      start: 'Lot of 12 parts, none started yet',
      flow: 'Part of the lot moves on, the rest waits',
      repair: 'One part out of tolerance goes back to Welding for repair',
      fixed: 'Repaired, it returns to shipping',
      end: 'Full lot in shipping',
      pause: 'Pause', resume: 'Resume', replay: 'Replay',
    },
  };

  // [quantidade, de, para, texto]. Postos: 0 a iniciar, 1 corte, 2 solda, 3 pintura, 4 expedição
  const STEPS = [
    [5, 0, 1, 'flow'], [3, 1, 2, 'flow'], [4, 0, 1, 'flow'], [3, 2, 3, 'flow'], [4, 1, 2, 'flow'], [3, 3, 4, 'flow'],
    [1, 4, 2, 'repair'], [3, 0, 1, 'repair'], [1, 2, 4, 'fixed'],
    [4, 2, 3, 'flow'], [5, 1, 2, 'flow'], [4, 3, 4, 'flow'], [5, 2, 3, 'flow'], [5, 3, 4, 'end'],
  ];
  const STEP_MS = 950;

  function setupLot(figure) {
    const text = TEXT[document.documentElement.lang === 'en' ? 'en' : 'pt'];
    const stops = [...figure.querySelectorAll('.units')];
    const units = [...figure.querySelectorAll('.units i')];
    const sum = figure.querySelector('.sum');
    const log = figure.querySelector('.log');
    const button = figure.querySelector('button');
    let next = 0;
    let timer = null;

    // FLIP: mede, muda o HTML, mede de novo e anima só a diferença
    function rearrange(change) {
      const before = units.map((unit) => unit.getBoundingClientRect());
      change();
      units.forEach((unit, i) => {
        const now = unit.getBoundingClientRect();
        const dx = before[i].left - now.left;
        const dy = before[i].top - now.top;
        if (dx || dy) {
          unit.animate(
            [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
            { duration: 650, easing: 'cubic-bezier(.3, 0, .2, 1)' },
          );
        }
      });
      sum.textContent = `${stops.map((stop) => stop.children.length).join(' + ')} = ${units.length}`;
    }

    function reset() {
      next = 0;
      log.textContent = text.start;
      rearrange(() => {
        for (const unit of units) unit.classList.remove('repair');
        stops[0].append(...units);
      });
    }

    function step() {
      const [count, from, to, message] = STEPS[next++];
      const moving = [...stops[from].children].slice(-count);
      log.textContent = text[message];
      rearrange(() => {
        if (to === 2 && from === 4) moving[0].classList.add('repair');
        if (to === 4) for (const unit of moving) unit.classList.remove('repair');
        stops[to].append(...moving);
      });
      if (next < STEPS.length) {
        timer = setTimeout(step, STEP_MS);
      } else {
        timer = null;
        button.textContent = text.replay;
      }
    }

    function play() {
      if (next === 0 || next === STEPS.length) reset();
      button.textContent = text.pause;
      timer = setTimeout(step, STEP_MS);
    }

    function pause() {
      clearTimeout(timer);
      timer = null;
      button.textContent = text.resume;
    }

    button.hidden = false;
    button.addEventListener('click', () => (timer ? pause() : play()));
    return play;
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('[data-print]').addEventListener('click', () => window.print());
    if (still) return;

    // Cada animação começa quando aparece na tela, uma vez só
    const starts = new Map();
    const seen = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        seen.unobserve(target);
        starts.get(target)();
      }
    }, { threshold: 0.6 });

    for (const race of document.querySelectorAll('.race')) starts.set(race, () => race.classList.add('run'));
    for (const lot of document.querySelectorAll('.lot')) starts.set(lot, setupLot(lot));
    for (const target of starts.keys()) seen.observe(target);
  });
}
