function scrambleText(text, unchangedIndex, characters = '+*#/%?01') {
  return text.replace(/[a-z]/gi, (letter, index) =>
    index === unchangedIndex ? letter : characters[Math.floor(Math.random() * characters.length)]
  );
}

const menu = document.querySelector('#menu');
menu.addEventListener('click', () => {
  const open = document.querySelector('#nav').classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close −' : 'Menu +';
});

const navMotion = matchMedia('(prefers-reduced-motion: no-preference)');
document.querySelectorAll('header a').forEach(link => {
  let label = link.querySelector('.brand-name');
  if (!label) {
    label = document.createElement('span');
    label.textContent = link.textContent;
    link.replaceChildren(label);
  }
  const text = label.textContent;
  const letters = Array.from(text.matchAll(/[a-z]/gi), match => match.index);
  const original = document.createElement('span');
  const overlay = document.createElement('span');
  original.textContent = text;
  overlay.setAttribute('aria-hidden', 'true');
  label.classList.add('nav-scramble');
  label.replaceChildren(original, overlay);

  let timer;
  function stopScramble() {
    clearTimeout(timer);
    label.classList.remove('is-scrambling');
    overlay.textContent = '';
  }

  link.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || !navMotion.matches) return;
    stopScramble();
    const unchangedIndex = letters[Math.floor(Math.random() * letters.length)];
    const characters = '+*#/%?01ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let frames = 5;

    function showFrame() {
      overlay.textContent = scrambleText(text, unchangedIndex, characters);
      label.classList.add('is-scrambling');
      frames--;
      timer = setTimeout(frames ? showFrame : stopScramble, 75);
    }

    showFrame();
  });
  link.addEventListener('pointerleave', stopScramble);
});

const demoMode = document.querySelector('meta[name="site-mode"][content="demo"]');
const submissionForms = document.querySelectorAll('form[action="/api/contact"], form[action="/api/newsletter"]');
if (demoMode) {
  document.querySelectorAll('form[action="/api/newsletter"]').forEach(form => {
    form.querySelector('[role=status]').textContent = 'Demo only. Submissions are not sent or stored.';
  });
}

submissionForms.forEach(form => form.addEventListener('submit', async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const message = form.querySelector('[role=status]');
  const button = form.querySelector('button');
  if (form.action.endsWith('newsletter') && !data.events && !data.monthly) {
    message.textContent = 'Choose at least one subscription.';
    return;
  }
  if (demoMode) {
    message.textContent = 'Demo complete. Nothing was sent or stored.';
    form.reset();
    return;
  }
  button.disabled = true;
  try {
    const response = await fetch(form.getAttribute('action'), {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    if (!response.ok) throw Error();
    message.textContent = data.topic ? 'Your enquiry has been saved on this Mac.' : 'Your newsletter preferences have been saved on this Mac.';
    form.reset();
  } catch {
    message.textContent = 'Could not save. Open the site with Start.command and try again.';
  } finally {
    button.disabled = false;
  }
}));

(() => {
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;

  const artwork = document.querySelectorAll('.vascular-art');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const intersecting = new Set();
  let timer;
  let pulse;

  function canAnimate() {
    return !motion.matches && !document.hidden && intersecting.size > 0;
  }

  function playSignal() {
    timer = undefined;
    if (!canAnimate()) return;

    const visible = [...intersecting];
    const fibres = visible[Math.floor(Math.random() * visible.length)];
    const paths = fibres.querySelectorAll('.vascular-fibre-signal');
    const path = paths[Math.floor(Math.random() * paths.length)];
    const { width, height } = fibres.getBoundingClientRect();
    const duration = Math.max(11_000, Math.max(width, height) / 42 * 1000);
    const animation = path.animate([
      { strokeDashoffset: '2', opacity: 0 },
      { opacity: .72, offset: .12 },
      { opacity: .72, offset: .82 },
      { strokeDashoffset: '-100', opacity: 0 }
    ], duration);
    pulse = { animation, fibres };
    timer = setTimeout(playSignal, duration + 10_000 + Math.random() * 8_000);
  }

  function syncVisibility() {
    const enabled = canAnimate();
    if (pulse && (!enabled || !intersecting.has(pulse.fibres))) {
      pulse.animation.cancel();
      pulse = undefined;
    }
    if (!enabled) {
      clearTimeout(timer);
      timer = undefined;
    } else if (timer === undefined) {
      timer = setTimeout(playSignal, 3_000 + Math.random() * 3_000);
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) intersecting.add(target);
      else intersecting.delete(target);
    }
    syncVisibility();
  });
  artwork.forEach(fibres => observer.observe(fibres));
  document.addEventListener('visibilitychange', syncVisibility);
  motion.addEventListener('change', syncVisibility);
})();
