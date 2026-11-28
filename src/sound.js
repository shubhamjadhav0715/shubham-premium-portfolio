const preferenceKey = 'sj-portfolio-sound';

const cues = {
  click: [{ from: 510, to: 340, length: 0.065, volume: 0.026 }],
  button: [{ from: 500, to: 640, length: 0.085, volume: 0.033, wave: 'triangle' }],
  navigation: [{ from: 540, to: 730, length: 0.09, volume: 0.028 }],
  transition: [
    { from: 420, to: 470, length: 0.095, volume: 0.022 },
    { from: 660, to: 780, length: 0.12, volume: 0.019, delay: 0.036 },
  ],
};

export function readSoundPreference() {
  try {
    return window.localStorage.getItem(preferenceKey) !== 'off';
  } catch {
    return true;
  }
}

export function saveSoundPreference(enabled) {
  try {
    window.localStorage.setItem(preferenceKey, enabled ? 'on' : 'off');
  } catch {
    // The current page can still apply the preference.
  }
}

export function createPortfolioSound(enabled) {
  let context;
  let master;
  let resuming;
  let lastCueTime = -Infinity;

  function unlock() {
    if (!enabled) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;

    try {
      if (!context) {
        context = new Audio();
        master = context.createGain();
        master.connect(context.destination);
      }
      if (context.state !== 'running') {
        const attempt = context.resume().catch(() => {});
        resuming = attempt;
        attempt.then(() => {
          if (resuming === attempt) resuming = undefined;
        });
      }
    } catch {
      // Audio stays optional if the browser cannot initialise it.
    }
  }

  async function play(name) {
    if (!enabled || !context) return;
    const current = context;
    if (resuming) await resuming;
    if (!enabled || context !== current || current.state !== 'running') return;

    const now = current.currentTime;
    if (now - lastCueTime < 0.04) return;
    lastCueTime = now;

    for (const note of cues[name]) {
      const start = now + (note.delay || 0);
      const end = start + note.length;
      const voice = current.createOscillator();
      const envelope = current.createGain();
      voice.type = note.wave || 'sine';
      voice.frequency.setValueAtTime(note.from, start);
      voice.frequency.exponentialRampToValueAtTime(note.to, end);
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(note.volume, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, end);
      voice.connect(envelope);
      envelope.connect(master);
      voice.onended = () => {
        voice.disconnect();
        envelope.disconnect();
      };
      voice.start(start);
      voice.stop(end);
    }
  }

  function setEnabled(value) {
    enabled = value;
    if (master) master.gain.setValueAtTime(value ? 1 : 0, context.currentTime);
  }

  function close() {
    if (context) context.close().catch(() => {});
    context = undefined;
    master = undefined;
    resuming = undefined;
    lastCueTime = -Infinity;
  }

  return { unlock, play, setEnabled, close };
}

export function connectPortfolioSound(audio) {
  function unlockFromInteraction(event) {
    if (event.isTrusted) audio.unlock();
  }

  function click(event) {
    if (!event.isTrusted || !(event.target instanceof Element)) return;
    if (event.target.closest('[data-sound-toggle]')) return;
    audio.unlock();

    const link = event.target.closest('a[href]');
    if (link) {
      const destination = new URL(link.href, window.location.href);
      const samePage = destination.origin === window.location.origin &&
        destination.pathname === window.location.pathname &&
        destination.search === window.location.search;
      const changesSection = samePage && destination.hash && destination.hash !== window.location.hash;
      if (changesSection && event.button === 0 && !event.metaKey && !event.ctrlKey &&
          !event.shiftKey && !event.altKey && (!link.target || link.target === '_self')) return;
      audio.play('navigation');
    } else {
      audio.play(event.target.closest('button, [role="button"]') ? 'button' : 'click');
    }
  }

  const transition = () => audio.play('transition');
  const gestures = ['pointerup', 'touchend', 'keydown'];
  gestures.forEach(type => window.addEventListener(type, unlockFromInteraction, { passive: true }));
  document.addEventListener('click', click);
  window.addEventListener('hashchange', transition);
  return () => {
    gestures.forEach(type => window.removeEventListener(type, unlockFromInteraction));
    document.removeEventListener('click', click);
    window.removeEventListener('hashchange', transition);
    audio.close();
  };
}
