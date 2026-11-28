import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from './i18n.jsx';

const paths = {
  github: 'M9 19c-4 1.5-4-2-6-2m12 4v-3c0-.8-.2-1.4-.6-1.8 2.2-.3 4.6-1.1 4.6-5a3.9 3.9 0 0 0-1-2.7c.1-.3.5-1.3-.1-2.7 0 0-.9-.3-2.9 1a9 9 0 0 0-5 0c-2-1.3-2.9-1-2.9-1-.6 1.4-.2 2.4-.1 2.7a3.9 3.9 0 0 0-1 2.7c0 3.9 2.4 4.7 4.6 5-.4.4-.6 1-.6 1.8v3M12 2a10 10 0 1 1 0 20A10 10 0 0 1 12 2Z',
  linkedin: 'M4 4h16v16H4zM8 10v7m0-10h.01M12 17v-7m0 2c1-3 5-2 5 1v4',
  chat: 'M20 4H4v13h5l3 4 3-4h5zm-12 6h8m-8 3h5',
  arrow: 'M6 18 18 6M8 6h10v10',
  home: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z',
  skills: 'm8 5-6 7 6 7m8-14 6 7-6 7m-2-16-4 18',
  projects: 'M3 6h7l2 2h9v12H3zM3 12h18',
  contact: 'M3 5h18v14H3zm0 1 9 7 9-7',
  search: 'M21 21l-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5m-2 7a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z',
  moon: 'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z',
  volume: 'M3 9h4l5-4v14l-5-4H3zm13 0q4 3 0 6m2-9q7 6 0 12',
  mute: 'M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5',
  react: 'M12 12h.01M22 12c0 2-4.5 3.6-10 3.6S2 14 2 12s4.5-3.6 10-3.6S22 10 22 12ZM17 20.7c-1.7 1-5.4-2.1-8.1-6.9S5.3 4.3 7 3.3s5.4 2.1 8.1 6.9S18.7 19.7 17 20.7Zm-10 0c-1.7-1-.8-5.7 1.9-10.5S15.3 2.3 17 3.3s.8 5.7-1.9 10.5S8.7 21.7 7 20.7Z',
  cube: 'm12 2 9 5v10l-9 5-9-5V7zm0 10 9-5m-9 5L3 7m9 5v10',
  database: 'M20 6c0 1.7-3.6 3-8 3S4 7.7 4 6s3.6-3 8-3 8 1.3 8 3Zm0 0v12c0 1.7-3.6 3-8 3s-8-1.3-8-3V6m0 6c0 1.7 3.6 3 8 3s8-1.3 8-3',
  stack: 'm12 3 10 5-10 5L2 8zm-9 9 9 5 9-5M3 16l9 5 9-5',
  education: 'm2 9 10-5 10 5-10 5zm4 2v6c3 3 9 3 12 0v-6m4-2v7',
};

const roles = ['Software Engineer', 'Full-Stack Developer', 'Three.js Developer', 'Creative Developer'];
const tech = [
  { name: 'React', icon: 'react', tone: 'cyan' },
  { name: 'Three.js', icon: 'cube', tone: 'violet' },
  { name: 'JavaScript', icon: 'skills', tone: 'gold' },
];
const skillIcons = { Frontend: 'skills', Backend: 'stack', Database: 'database', Tools: 'stack' };

export function Icon({ name, size = 20 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]} />
  </svg>;
}

export function Logo({ decorative = false }) {
  const { t } = useLanguage();
  const mark = <><span>S</span>J<span className="logo-dot">.</span></>;
  if (decorative) return <span className="logo">{mark}</span>;
  return <a className="logo" href="#home" aria-label={'SJ. ' + t('Shubham Jadhav home')}>{mark}</a>;
}

export function Preloader() {
  const [visible, setVisible] = useState(() => {
    try { return !sessionStorage.getItem('sj-portfolio-v2-visited'); } catch { return true; }
  });
  useEffect(() => {
    if (!visible) return;
    try { sessionStorage.setItem('sj-portfolio-v2-visited', '1'); } catch { /* Storage is optional. */ }
    const timeout = window.setTimeout(() => setVisible(false), 780);
    return () => window.clearTimeout(timeout);
  }, [visible]);
  if (!visible) return null;
  return <div className="preloader" aria-hidden="true"><div className="preloader-mark"><Logo decorative /></div></div>;
}

export function Ambient() {
  return <div className="ambient" aria-hidden="true">
    <div className="ambient-glow" />
    <div className="ambient-grid" />
    <div className="particles" />
    <div className="touch-glow" />
  </div>;
}

export function AnimatedRole() {
  const {t,language} = useLanguage();
  const labels = roles.map(t);
  const node = useRef(null);
  const [role, setRole] = useState(labels[0]);
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let timer;
    let visible = true;
    setRole(labels[0]);
    const tokens = labels.map(label => typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter(language, { granularity: 'grapheme' }).segment(label), value => value.segment)
      : Array.from(label));
    let index = 0;
    let length = tokens[0].length;
    let deleting = true;

    function schedule(delay = 1900) {
      clearTimeout(timer);
      if (visible && !document.hidden && !preference.matches) timer = window.setTimeout(tick, delay);
    }

    function tick() {
      length += deleting ? -1 : 1;
      setRole(tokens[index].slice(0, length).join(''));
      if (length === 0) {
        index = (index + 1) % labels.length;
        deleting = false;
        schedule(180);
      } else if (length === tokens[index].length) {
        deleting = true;
        schedule();
      } else {
        schedule(deleting ? 38 : 67);
      }
    }

    function visibility() { schedule(); }
    function motion() {
      if (preference.matches) {
        setRole(labels[0]);
        index = 0;
        length = tokens[0].length;
        deleting = true;
      }
      schedule();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(node.current);
    document.addEventListener('visibilitychange', visibility);
    preference.addEventListener('change', motion);
    schedule();
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      preference.removeEventListener('change', motion);
    };
  }, [language]);

  return <p className="role" ref={node}>
    <span className="visually-hidden">{labels.join(', ')}</span>
    <span className="role-typing" aria-hidden="true">{role}</span>
  </p>;
}

export function Portrait() {
  const { t } = useLanguage();
  return <div className="portrait-stage" data-tilt>
    <svg className="clip-definitions" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="portrait-clip" clipPathUnits="objectBoundingBox">
          <path clipRule="evenodd" transform="scale(.001529052 .001430615)" d="M179 699
            C174 688 168 668 162 657 C150 640 137 624 130 605
            C121 588 121 565 123 549 C125 531 135 507 139 486
            C138 464 139 445 147 425 C151 408 155 391 160 377
            C163 359 164 349 180 343 C203 331 229 321 251 314
            L269 299 C270 293 266 281 263 272 C259 260 257 250 256 244
            C245 243 241 229 242 213 C242 204 244 198 249 199
            L248 180 C242 174 244 163 239 157 C235 148 240 142 243 135
            C244 124 250 118 259 115 C262 109 279 105 288 101
            C307 93 326 96 341 103 C350 95 355 108 366 110
            C379 115 386 128 384 145 C386 158 380 169 376 179 L374 200
            C381 196 386 201 386 213 C386 229 379 246 369 246
            L364 277 C370 287 380 292 389 300 C406 309 424 315 439 320
            C466 328 486 334 496 344 C502 353 506 378 514 398
            C521 420 529 444 532 464 C536 489 538 512 543 537
            C551 557 551 575 547 592 C542 608 525 619 510 630
            L471 652 Q472 673 477 699 Z
            M200 556 Q196 563 195 570 Q197 574 192 585 L201 593 Q201 575 200 556 Z
            M457 532 Q460 544 467 550 Q472 557 467 562 L455 569 Q453 551 457 532 Z" />
        </clipPath>
      </defs>
    </svg>
    <div className="portrait-field">
      <div className="orbit orbit-a" aria-hidden="true" />
      <div className="orbit orbit-b" aria-hidden="true" />
      <div className="orbit orbit-c" aria-hidden="true" />
      <figure className="portrait">
        <div className="portrait-source">
          <img src="/portrait.jpg" width="654" height="699" alt={t('Portrait of Shubham Jadhav')} fetchPriority="high" />
        </div>
        <figcaption><span aria-hidden="true" />{t('Pune, India')}</figcaption>
      </figure>
      {tech.map(({ name, icon, tone }) => <a key={name} className={'tech-orbit tech-' + tone}
        href="#skill-frontend" aria-label={t('Skills') + ': ' + name} data-magnetic>
        <Icon name={icon} size={21} /><span aria-hidden="true">{name}</span>
      </a>)}
    </div>
  </div>;
}

export function SkillGroup({ group, items }) {
  const {t} = useLanguage();
  return <article className="card skill-card" id={'skill-' + group.toLowerCase()} data-tilt>
    <div className="skill-title"><span className="skill-icon"><Icon name={skillIcons[group]} size={24} /></span><h3>{t(group)}</h3></div>
    <ul className="chips">
      {items.map(item => <li key={item}>{item}</li>)}
    </ul>
  </article>;
}

export function BottomNav({ active, onNavigate }) {
  const {t} = useLanguage();
  const links = [['Home', 'home'], ['Skills', 'skills'], ['Projects', 'projects'], ['Contact', 'contact']];
  return <nav className="bottom-nav" aria-label={t('Mobile shortcuts')}>
    {links.map(([label, id]) => <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}
      onClick={onNavigate}>
      <Icon name={id} size={18} /><span>{t(label)}</span>
    </a>)}
  </nav>;
}
