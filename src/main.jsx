import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import './professional.css';
import { businessMessage, email, github, languages, linkedin, localizedPath, objective,
  personalWhatsApp, projects, sections, services, skills, summary } from './content.js';
import { Ambient, AnimatedRole, BottomNav, Icon, Logo, Portrait, Preloader, SkillGroup } from './visuals.jsx';
import { connectVisualEffects } from './effects.js';
import { connectPortfolioSound, createPortfolioSound, readSoundPreference, saveSoundPreference } from './sound.js';
import { Contact, CvLink, Education, enquiryUrl, GitHubDashboard, Modal, Projects, ResumeContent, Section, Services } from './sections.jsx';
import { Assistant, Privacy, Terminal } from './widgets.jsx';
import { LanguageProvider, useLanguage } from './i18n.jsx';
import { track } from './analytics-client.js';

const business = import.meta.env.VITE_BUSINESS_MODE === 'commercial';
const navigation = sections.filter(([id]) => id !== 'services' || business);
const resumePath = /^\/(?:mr\/|hi\/)?resume\/?$/;

function LanguageSelect() {
  const { t, language, select } = useLanguage();
  return <label className="language-select"><span className="visually-hidden">{t('Language')}</span>
    <select aria-label={t('Language')} value={language} onChange={event => select(event.target.value)}>
      {Object.entries(languages).map(([code,label]) => <option lang={code} value={code} key={code}>{label}</option>)}
    </select>
  </label>;
}

function Search({ dialog }) {
  const { t } = useLanguage();
  const [query,setQuery] = useState('');
  const entries = [
    ['Home','home','Section'],
    ...navigation.map(([id,label]) => [label,id,'Section']),
    ...projects.map(project => [project.name,project.repo.toLowerCase(),'Project']),
    ...Object.entries(skills).flatMap(([group,items]) => items.map(item => [item,'skill-'+group.toLowerCase(),'Skill'])),
    ...(business ? services.map(service => [service.title,'service-'+service.id,'Service']) : []),
  ];
  const term=query.trim().toLocaleLowerCase();
  const matches=entries.filter(([item]) => t(item).toLocaleLowerCase().includes(term) ||
    (typeof item==='string' && item.toLowerCase().includes(term))).slice(0,9);
  function submit(event) {
    event.preventDefault();
    if (!matches.length) return;
    dialog.current.close();
    location.hash=matches[0][1];
  }
  return <Modal dialog={dialog} title={t('Search portfolio')} id="search-title" className="search-dialog" onClose={() => setQuery('')}>
    <form role="search" onSubmit={submit}><label><span className="visually-hidden">{t('Search portfolio')}</span>
      <input type="search" placeholder={t('Search sections, projects, and skills')} value={query}
        onChange={event => setQuery(event.target.value)} autoFocus /></label></form>
    <ul className="search-results">{matches.map(([item,id,kind]) => <li key={t(item)}><a href={'#'+id} onClick={() => dialog.current.close()}>
      <span>{t(item)}</span><small>{t(kind)}</small></a></li>)}</ul>
    {!matches.length && <p role="status">{t('No results found.')}</p>}
  </Modal>;
}

function BusinessButton() {
  const { t } = useLanguage();
  return <a className="business-float" href={enquiryUrl(t(businessMessage))} aria-label={t('Chat on WhatsApp Business')}
    aria-describedby="business-tooltip" onClick={() => track('business')}>
    <span className="business-tooltip" id="business-tooltip" role="tooltip">{t('Let’s Talk Business')}</span>
    <span className="business-icon" aria-hidden="true">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.5 11.7a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L4 20.5l1.2-4.2A8.5 8.5 0 1 1 20.5 11.7Z" />
        <path d="M10 8.5h2.8a1.7 1.7 0 1 1 0 3.4H10m0 0h3.1a1.9 1.9 0 1 1 0 3.8H10V8.5" />
      </svg>
    </span>
    <span className="business-float-label">{t('Business WhatsApp')}</span>
  </a>;
}

function App() {
  const { t, language } = useLanguage();
  const [menu,setMenu] = useState(false);
  const [light,setLight] = useState(false);
  const [active,setActive] = useState('home');
  const [sound,setSound] = useState(readSoundPreference);
  const [audio] = useState(() => createPortfolioSound(sound));
  const [quote,setQuote] = useState(null);
  const [install,setInstall] = useState(null);
  const search=useRef(null), assistant=useRef(null), terminal=useRef(null), privacy=useRef(null);
  const seen=useRef(new Set());

  function show(dialog) {
    setMenu(false);
    const current = [search,assistant,terminal,privacy].find(ref => ref.current?.open);
    if (current===dialog) current.current.close();
    else {
      current?.current.close();
      const open = document.querySelector('dialog[open]');
      if (open) open.close();
      dialog.current.showModal();
      if (dialog === search || dialog === terminal) dialog.current.querySelector('input')?.focus();
    }
  }
  const toggleTheme=() => setLight(value => !value);
  useEffect(() => { document.documentElement.dataset.theme=light ? 'light' : 'dark'; },[light]);
  useEffect(() => connectPortfolioSound(audio),[audio]);
  useEffect(() => {
    document.documentElement.dataset.business = String(business);
    const root = document.documentElement;
    if (navigator.connection?.saveData || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)) {
      root.dataset.effects = 'light';
    }
    function visibility() { root.dataset.tabHidden=String(document.hidden); }
    visibility();
    document.addEventListener('visibilitychange',visibility);
    const gestures = ['pointerdown', 'keydown', 'scroll'];
    function startDecorations() {
      root.dataset.motionReady = 'true';
      gestures.forEach(type => window.removeEventListener(type,startDecorations));
    }
    gestures.forEach(type => window.addEventListener(type,startDecorations,{passive:true}));
    function keyboard(event) {
      if ((event.metaKey || event.ctrlKey) && ['k','`'].includes(event.key.toLowerCase())) {
        event.preventDefault();
        show(event.key.toLowerCase()==='k' ? search : terminal);
      }
      if (event.key==='Escape') setMenu(false);
    }
    function installEvent(event) {
      event.preventDefault();
      setInstall(event);
    }
    window.addEventListener('keydown',keyboard);
    window.addEventListener('beforeinstallprompt',installEvent);
    const disconnect = connectVisualEffects(id => {
      setActive(id);
      if (!seen.current.has(id)) { seen.current.add(id); track('section',{ section:id }); }
    });
    track('page');
    return () => {
      disconnect();
      document.removeEventListener('visibilitychange',visibility);
      gestures.forEach(type => window.removeEventListener(type,startDecorations));
      window.removeEventListener('keydown',keyboard);
      window.removeEventListener('beforeinstallprompt',installEvent);
    };
  }, []);

  function toggleSound() {
    const on=!sound;
    audio.setEnabled(on);
    setSound(on);
    saveSoundPreference(on);
    if (on) { audio.unlock(); audio.play('button'); }
  }
  async function installPortfolio() {
    if (!install) return;
    try { await install.prompt(); } finally { setInstall(null); }
  }

  return <>
    <Ambient /><Preloader />
    <a className="skip" href="#main">{t('Skip to content')}</a>
    <header className="site-header">
      <div className="header-inner">
        <Logo />
        <nav id="navigation" className={menu ? 'open' : ''} aria-label={t('Main navigation')}>
          {navigation.map(([id,label]) => <a key={id} href={'#'+id} aria-current={active===id ? 'location' : undefined}
            onClick={() => setMenu(false)}>{t(label)}</a>)}
        </nav>
        <div className="header-actions">
          <button className="icon-button" type="button" onClick={() => show(search)} aria-label={t('Search portfolio')}
            title={t('Search portfolio')} aria-keyshortcuts="Control+K Meta+K"><Icon name="search" /></button>
          <button className="icon-button" type="button" onClick={toggleTheme} aria-label={t('Toggle theme')}
            title={t('Toggle theme')} aria-pressed={light}><Icon name={light ? 'moon' : 'sun'} /></button>
          <button className="icon-button header-sound" type="button" data-sound-toggle aria-label={t('Sound effects')}
            title={t(sound ? 'Sound on' : 'Sound off')} aria-pressed={sound} onClick={toggleSound}><Icon name={sound ? 'volume' : 'mute'} /></button>
          <LanguageSelect />
          <button className="mobile icon-button hamburger" type="button" aria-label={t(menu ? 'Close menu' : 'Open menu')}
            aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(value => !value)}>
            <span aria-hidden="true"><i /><i /><i /></span>
          </button>
        </div>
        <div className="scroll-progress" aria-hidden="true"><span /></div>
      </div>
    </header>

    <main id="main">
      <section className="hero" id="home" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow availability">{t('Available for opportunities')}</p>
          <h1 id="hero-title">{t('Shubham')} <span>{t('Jadhav.')}</span></h1>
          <AnimatedRole />
          <p className="intro">{t('BCA graduate building web applications and exploring interactive 3D experiences with Three.js.')}</p>
        </div>
        <Portrait />
        <div className="hero-actions">
          <div className="actions">
            <a className="button primary" href="#projects" data-magnetic>{t('Explore projects')} <Icon name="arrow" size={15} /></a>
            <a className="button" href="#contact" data-magnetic>{t('Get in touch')}</a>
          </div>
          <div className="hero-links">
            <CvLink className="text-button" label="Download CV" />
            <a className="icon-button" href={github} aria-label="GitHub" title="GitHub"><Icon name="github" size={19} /></a>
            <a className="icon-button" href={linkedin} aria-label="LinkedIn" title="LinkedIn"><Icon name="linkedin" size={19} /></a>
          </div>
        </div>
      </section>
      <Section id="about" eyebrow="About me" title="From idea to web app">
        <div className="about-layout">
          <div className="about-copy"><p className="lede">{t(summary)}</p><p>{business ? t(objective) :
            t(['Open to software engineering and full-stack development roles.', 'सॉफ्टवेअर इंजिनिअरिंग आणि फुल-स्टॅक विकासाच्या भूमिकांसाठी उपलब्ध.', 'सॉफ्टवेयर इंजीनियरिंग और फुल-स्टैक डेवलपमेंट भूमिकाओं के लिए उपलब्ध।'])}</p></div>
          <article className="terminal">
            <p><span aria-hidden="true">$ </span>whoami</p><p>{t('Shubham Jadhav')}</p>
            <button className="text-button" type="button" onClick={() => show(terminal)} aria-keyshortcuts="Control+` Meta+`">{t('Open interactive terminal')}</button>
          </article>
        </div>
      </Section>
      <Section id="skills" eyebrow="Skills" title="Technology stack">
        <div className="grid skills-grid">{Object.entries(skills).map(([group,items]) => <SkillGroup key={group} group={group} items={items} />)}</div>
      </Section>
      {business && <Services requestQuote={setQuote} />}
      <Projects />
      <Education business={business} />
      <GitHubDashboard />
      <Contact quote={quote} business={business} />
    </main>

    <footer className="professional-footer">
      <div className="footer-main">
        <div><Logo /><p>{t('Software developer based in Pune, India.')}</p></div>
        <nav aria-label={t('Quick links')}>
          <a href="#projects">{t('Projects')}</a><a href={localizedPath(language,true)}>{t('Resume')}</a>
          <a href="#contact">{t('Contact')}</a><a href="#home">{t('Back to top')}</a>
        </nav>
        <div className="footer-social">
          <a className="icon-button" href={github} aria-label="GitHub"><Icon name="github" size={19} /></a>
          <a className="icon-button" href={linkedin} aria-label="LinkedIn"><Icon name="linkedin" size={19} /></a>
          <a className="icon-button" href={'mailto:'+email} aria-label={t('Email')}><Icon name="contact" size={19} /></a>
          <a className="text-link" href={personalWhatsApp}>{t('Personal WhatsApp')}</a>
          {business && <a className="text-link" href={enquiryUrl(t(businessMessage))} onClick={() => track('business')}>{t('Business WhatsApp')}</a>}
        </div>
      </div>
      <div className="footer-meta">
        <p>© {new Date().getFullYear()} · {t('Designed & developed by Shubham Jadhav')}</p>
        <div className="footer-actions">
          <button className="text-button sound-toggle" type="button" data-sound-toggle
            aria-label={t('Sound effects') + ' · ' + t(sound ? 'Sound on' : 'Sound off')}
            aria-pressed={sound} onClick={toggleSound}>
            <span className="sound-bars" aria-hidden="true"><i /><i /><i /></span>{t(sound ? 'Sound on' : 'Sound off')}
          </button>
          <button className="text-button" type="button" onClick={() => show(privacy)}>{t('Privacy & install')}</button>
        </div>
      </div>
    </footer>
    <BottomNav active={active} onNavigate={() => setMenu(false)} />
    <button className="ask-launch" type="button" aria-label={t('Ask SJ')} onClick={() => show(assistant)} title={t('Ask SJ')}>
      <Icon name="chat" size={23} /><span>{t('Ask SJ')}</span>
    </button>
    {business && <BusinessButton />}
    <Search dialog={search} />
    <Assistant dialog={assistant} business={business} />
    <Terminal dialog={terminal} business={business} onTheme={toggleTheme} />
    <Privacy dialog={privacy} installPrompt={install} onInstall={installPortfolio} onConsent={enabled => {
      if (enabled) { track('page'); track('section',{section:active}); }
    }} />
  </>;
}

function ResumePage() {
  const { t,language } = useLanguage();
  useEffect(() => track('page'),[]);
  return <main className="standalone-resume">
    <div className="resume-actions"><a className="button" href={localizedPath(language)}>{t('Home')}</a><LanguageSelect /></div>
    <article className="card"><h1>{t('Shubham Jadhav')}</h1><ResumeContent business={business} /></article>
    <div className="resume-actions"><CvLink /><button className="button" type="button" onClick={() => window.print()}>{t('Print résumé')}</button></div>
  </main>;
}

createRoot(document.getElementById('root')).render(<LanguageProvider>{resumePath.test(location.pathname) ? <ResumePage /> : <App />}</LanguageProvider>);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, { once:true });
}
