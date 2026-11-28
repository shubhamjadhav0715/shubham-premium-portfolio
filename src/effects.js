export function connectVisualEffects(onSectionChange) {
  const root = document.documentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const progress = document.querySelector('.scroll-progress span');
  const sections = [...document.querySelectorAll('main > section')];
  const header = document.querySelector('.site-header');
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      reveals.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll('.section').forEach(section => reveals.observe(section));

  let scrollFrame = 0;
  let moveFrame = 0;
  let currentSection = '';
  let tilted;
  let magnetic;
  let pointer;
  let glow;

  function updateScroll() {
    scrollFrame = 0;
    const end = root.scrollHeight - window.innerHeight;
    const distance = window.scrollY;
    const fraction = end > 0 ? Math.max(0, Math.min(1, distance / end)) : 0;
    progress.style.transform = 'scaleX(' + fraction + ')';
    let section = sections[0];
    const line = Math.min(header.getBoundingClientRect().bottom + 48, window.innerHeight * 0.38);
    for (const candidate of sections) {
      if (candidate.getBoundingClientRect().top > line) break;
      section = candidate;
    }
    if (section.id !== currentSection) {
      currentSection = section.id;
      onSectionChange(currentSection);
    }
    if (!motion.matches && fine.matches && distance < window.innerHeight) {
      root.style.setProperty('--scroll-drift', Math.round(distance * 0.15) + 'px');
    }
  }

  function queueScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }

  function reset(element, properties) {
    properties.forEach(property => element?.style.removeProperty(property));
  }

  function move() {
    moveFrame = 0;
    const { clientX, clientY, target } = pointer;
    const nextTilt = target.closest('[data-tilt]');
    const nextMagnetic = target.closest('[data-magnetic]');
    if (nextTilt !== tilted) reset(tilted, ['--rx', '--ry']);
    if (nextMagnetic !== magnetic) reset(magnetic, ['--mx', '--my']);
    tilted = nextTilt;
    magnetic = nextMagnetic;
    if (tilted) {
      const rect = tilted.getBoundingClientRect();
      tilted.style.setProperty('--rx', (0.5 - (clientY - rect.top) / rect.height) * 12 + 'deg');
      tilted.style.setProperty('--ry', ((clientX - rect.left) / rect.width - 0.5) * 12 + 'deg');
    }
    if (magnetic) {
      const rect = magnetic.getBoundingClientRect();
      magnetic.style.setProperty('--mx', ((clientX - rect.left - rect.width / 2) * 0.12) + 'px');
      magnetic.style.setProperty('--my', ((clientY - rect.top - rect.height / 2) * 0.18) + 'px');
    }
  }

  function track(event) {
    if (root.dataset.effects === 'light' || motion.matches || !fine.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element)) return;
    if (!event.target.closest('[data-tilt], [data-magnetic]') && !tilted && !magnetic && !moveFrame) return;
    pointer = event;
    if (!moveFrame) moveFrame = requestAnimationFrame(move);
  }

  function ripple(event) {
    if (motion.matches || !(event.target instanceof Element)) return;
    const control = event.target.closest('.button, .icon-button, .tech-orbit');
    if (control && !control.disabled) {
      const bounds = control.getBoundingClientRect();
      control.querySelector('.ripple')?.remove();
      const wave = document.createElement('span');
      wave.className = 'ripple';
      wave.style.left = (event.clientX - bounds.left) + 'px';
      wave.style.top = (event.clientY - bounds.top) + 'px';
      control.append(wave);
      wave.addEventListener('animationend', () => wave.remove(), { once: true });
    }
    if (event.pointerType === 'touch' && event.target.closest('.portrait-stage')) {
      const element = document.querySelector('.touch-glow');
      glow?.cancel();
      element.style.left = event.clientX + 'px';
      element.style.top = event.clientY + 'px';
      glow = element.animate([
        { opacity: 0.8, transform: 'translate(-50%, -50%) scale(.3)' },
        { opacity: 0, transform: 'translate(-50%, -50%) scale(2)' },
      ], { duration: 600, easing: 'ease-out' });
    }
  }

  function clearPointer() {
    cancelAnimationFrame(moveFrame);
    moveFrame = 0;
    reset(tilted, ['--rx', '--ry']);
    reset(magnetic, ['--mx', '--my']);
    tilted = undefined;
    magnetic = undefined;
  }

  window.addEventListener('scroll', queueScroll, { passive: true });
  window.addEventListener('resize', queueScroll);
  document.addEventListener('pointermove', track, { passive: true });
  document.addEventListener('pointerdown', ripple, { passive: true });
  root.addEventListener('pointerleave', clearPointer);
  motion.addEventListener('change', clearPointer);
  const geometry = new ResizeObserver(queueScroll);
  geometry.observe(document.querySelector('main'));
  queueScroll();

  return () => {
    geometry.disconnect();
    reveals.disconnect();
    cancelAnimationFrame(scrollFrame);
    clearPointer();
    glow?.cancel();
    window.removeEventListener('scroll', queueScroll);
    window.removeEventListener('resize', queueScroll);
    document.removeEventListener('pointermove', track);
    document.removeEventListener('pointerdown', ripple);
    root.removeEventListener('pointerleave', clearPointer);
    motion.removeEventListener('change', clearPointer);
  };
}
