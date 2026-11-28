import React, { useEffect, useRef, useState } from 'react';
import { businessMessage, education, email, github, localizedPath, objective, projects, services, skills, summary } from './content.js';
import { useLanguage } from './i18n.jsx';
import { allowAnalytics, analyticsId, track } from './analytics-client.js';
import { enquiryUrl, Modal } from './sections.jsx';

const intents = [
  ['business', /business|quote|whatsapp|व्यावसायिक|व्यवसाय|कोटेशन|बिझनेस|बिज़नेस|व्हॉट्सअॅप|व्हाट्सऐप/i],
  ['resume', /\bcv\b|r[ée]sum[ée]|रेझ्युमे|रिज़्यूमे|रिज्यूमे|जीवनवृत्त/i],
  ['github', /github|repositories|repo|रिपॉझिटरी|रिपॉज़िटरी/i],
  ['education', /education|degree|university|\bbca\b|school|शिक्षण|शिक्षा|विद्यापीठ|विश्वविद्यालय|दहावी|बारावी/i],
  ['skills', /skill|tech|react|three\.js|python|कौशल्य|कौशल|तंत्रज्ञान/i],
  ['projects', /project|codeshare|scholarship|athleteiq|प्रकल्प|प्रोजेक्ट/i],
  ['services', /service|freelanc|सेवा|फ्रीलान्स|फ्रीलांस/i],
  ['jobs', /hiring|availab|career|job|नोकरी|नौकरी|करिअर|करियर|उपलब्ध/i],
  ['contact', /contact|email|reach|phone|संपर्क|ईमेल/i],
  ['about', /\bwho\b|about|background|शुभम|परिचय|बद्दल|पार्श्वभूमी/i],
  ['navigation', /navigate|website|section|नेव्हिगेशन|नेविगेशन|विभाग|अनुभाग/i],
];
const commandNames = ['help','about','skills','projects','education','services','resume','github','contact','business','theme','clear','whoami'];

function knowledge(intent, { t, language }, business) {
  const section = (id, label) => ({ url: '#' + id, label: t(label) });
  const contact = section('contact','Contact');
  if (['business','services'].includes(intent)) return business ? {
    text: services.map(service => t(service.title)).join(' · '),
    actions:[section('services','Services'),{ url:enquiryUrl(t(businessMessage)),label:t('Business WhatsApp') }],
  } : { text:t(['Use the contact form for recruitment or professional correspondence.', 'भरती किंवा व्यावसायिक पत्रव्यवहारासाठी संपर्क फॉर्म वापरा.', 'भर्ती या पेशेवर पत्राचार के लिए संपर्क फ़ॉर्म इस्तेमाल करें।']), actions:[contact] };
  const responses = {
    about: { text:t(summary), actions:[section('about','About')] },
    skills: { text:Object.values(skills).flat().join(' · '), actions:[section('skills','Skills')] },
    projects: { text:projects.map(project => project.name + ': ' + t(project.description)).join('\n'), actions:[section('projects','Projects')] },
    education: { text:education.map(entry => t(entry.degree) + ' · ' + t(entry.detail)).join('\n'), actions:[section('education','Education')] },
    resume: { text:t('View digital résumé'), actions:[{ url:localizedPath(language,true), label:t('Shareable résumé') }, section('education','Education & résumé')] },
    github: { text:github, actions:[section('github','Live GitHub dashboard'),{url:github,label:t('View GitHub profile')}] },
    contact: { text:email, actions:[contact,{url:'mailto:'+email,label:t('Email')}] },
    jobs: { text:business ? t(objective) : t(['Open to software engineering roles.', 'सॉफ्टवेअर इंजिनिअरिंगच्या नोकऱ्यांसाठी उपलब्ध.', 'सॉफ्टवेयर इंजीनियरिंग की नौकरियों के लिए उपलब्ध।']), actions:[contact] },
    navigation: { text:t('Search sections, projects, and skills'), actions:[section('projects','Projects'),section('education','Resume'),contact] },
  };
  return responses[intent] ?? { text:t('That information isn’t in my portfolio. Please contact me directly.'), actions:[contact] };
}

function Actions({ actions, close }) {
  if (!actions?.length) return null;
  return <div className="widget-actions">
    {actions.map(({url,label}) => <a className="text-link" href={url} key={url} onClick={() => {
      if (url.startsWith('https://wa.me/917744040512')) track('business');
      close();
    }}>{label}</a>)}
  </div>;
}

export function Assistant({ dialog, business }) {
  const language = useLanguage();
  const { t } = language;
  const [input,setInput] = useState('');
  const [history,setHistory] = useState([]);
  const [typing,setTyping] = useState(false);
  const timeout = useRef();
  const log = useRef();
  useEffect(() => () => clearTimeout(timeout.current), []);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [history,typing]);
  function ask(question, preset) {
    const text = question.trim().slice(0,300);
    if (!text || typing) return;
    setHistory(previous => [...previous, { user:text }].slice(-20));
    setInput('');
    setTyping(true);
    timeout.current = setTimeout(() => {
      const intent = preset || intents.find(([, pattern]) => pattern.test(text))?.[0];
      setHistory(previous => [...previous, { intent:intent ?? 'unknown' }].slice(-20));
      setTyping(false);
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 290);
  }
  function reset() {
    clearTimeout(timeout.current);
    setTyping(false);
    setHistory([]);
    setInput('');
  }
  const prompts = [['about','About'],['projects','Projects'],['resume','Resume'],['contact','Contact'],...(business ? [['services','Services']] : [])];
  return <Modal dialog={dialog} title={t('Ask SJ')} id="ask-title" className="assistant-dialog">
    <p className="eyebrow">{t('Portfolio-based smart assistant')}</p>
    <div className="chat-log" ref={log} role="log" aria-live="polite" aria-relevant="additions">
      <p className="chat-answer">{t('Ask about my background, projects, résumé or how to get in touch.')}</p>
      {history.map((entry,index) => {
        if (entry.user) return <p className="chat-user" key={index}>{entry.user}</p>;
        const answer = knowledge(entry.intent,language,business);
        return <div key={index} className="chat-answer"><p>{answer.text}</p><Actions actions={answer.actions} close={() => dialog.current.close()} /></div>;
      })}
      {typing && <p className="chat-typing">{t('Typing…')}</p>}
    </div>
    <div className="suggestions">{prompts.map(([intent,label]) => <button key={intent} type="button"
      className="toggle" disabled={typing} onClick={() => ask(t(label),intent)}>{t(label)}</button>)}</div>
    <form className="widget-input" onSubmit={event => { event.preventDefault(); ask(input); }}>
      <label><span className="visually-hidden">{t('Ask a question')}</span>
        <input placeholder={t('Ask a question')} value={input} onChange={event => setInput(event.target.value)} maxLength={300} /></label>
      <button className="button primary" disabled={typing}>{t('Send')}</button>
    </form>
    <button className="text-button" type="button" onClick={reset}>{t('Reset chat')}</button>
  </Modal>;
}

export function Terminal({ dialog, business, onTheme }) {
  const language=useLanguage();
  const {t} = language;
  const [input,setInput] = useState('');
  const [history,setHistory] = useState([]);
  const [rows,setRows] = useState([]);
  const [cursor,setCursor] = useState(0);
  const output = useRef(null);

  useEffect(() => {
    if (output.current) output.current.scrollTop = output.current.scrollHeight;
  },[rows]);

  function run(event) {
    event.preventDefault();
    const command = input.trim().toLowerCase();
    if (!command) return;
    const next = [...history,command].slice(-40);
    setHistory(next);
    setCursor(next.length);
    setInput('');
    if (command === 'clear') { setRows([]); return; }
    if (command === 'theme') onTheme();
    setRows(previous => [...previous,command].slice(-30));
  }
  function keydown(event) {
    if (event.key === 'Tab' && input) {
      const matches = commandNames.filter(command => command.startsWith(input.toLowerCase()));
      if (matches.length === 1 && matches[0] !== input) { event.preventDefault(); setInput(matches[0]); }
    }
    if (!['ArrowUp','ArrowDown'].includes(event.key) || !history.length) return;
    event.preventDefault();
    const index = Math.max(0,Math.min(history.length,cursor + (event.key === 'ArrowUp' ? -1 : 1)));
    setCursor(index);
    setInput(history[index] || '');
  }
  function answer(command) {
    if (command === 'help') return { text:commandNames.filter(value => business || !['services','business'].includes(value)).join(' · ') };
    if (command === 'whoami') return { text:t('Shubham Jadhav')+' · '+t('Software Engineer') };
    if (command === 'theme') return { text:t('Theme switched.') };
    if (command === 'sj') return { text:t(['SJ online. Curiosity is a feature.', 'SJ ऑनलाइन. कुतूहल हे वैशिष्ट्य आहे.', 'SJ ऑनलाइन। जिज्ञासा एक विशेषता है।']) };
    if (!commandNames.includes(command)) return { text:t('Unknown command. Type help.') };
    return knowledge(command,language,business);
  }
  return <Modal dialog={dialog} title={t('Developer terminal')} id="terminal-title" className="terminal-dialog">
    <div className="terminal-output" ref={output} role="log" aria-live="polite">
      <p>{t('Type help for available commands.')}</p>
      {rows.map((command,index) => {
        const result=answer(command);
        return <div key={index}><p className="terminal-prompt">$ {command}</p><p>{result.text}</p>
          <Actions actions={result.actions} close={() => dialog.current.close()} /></div>;
      })}
    </div>
    <form className="widget-input" onSubmit={run}>
      <label><span className="visually-hidden">{t('Command')}</span>
        <input value={input} placeholder="help" maxLength={80} autoCapitalize="none" autoComplete="off" spellCheck={false}
          onChange={event => setInput(event.target.value)} onKeyDown={keydown} autoFocus /></label>
      <button className="button primary">{t('Run')}</button>
    </form>
  </Modal>;
}

export function Privacy({ dialog, installPrompt, onInstall, onConsent }) {
  const { t } = useLanguage();
  const [ready,setReady] = useState(null);
  const [enabled,setEnabled] = useState(() => Boolean(analyticsId()));
  useEffect(() => {
    const node = dialog.current;
    function onOpen() {
      if (!node.open) return;
      fetch('/api/analytics?availability=1',{cache:'no-store'}).then(response => response.ok ? response.json() : null)
        .then(value => setReady(Boolean(value?.available))).catch(() => setReady(false));
    }
    const observer = new MutationObserver(onOpen);
    observer.observe(node,{attributes:true,attributeFilter:['open']});
    return () => observer.disconnect();
  }, [dialog]);
  function toggle() {
    const value=allowAnalytics(!enabled);
    setEnabled(value);
    onConsent(value);
  }
  return <Modal dialog={dialog} title={t('Privacy & install')} id="privacy-title">
    <p>{t('Optional analytics are off unless you opt in. They use an anonymous browser identifier and coarse device, referral and country categories. We do not store IP addresses. Aggregate data expires after 95 days. Contact details go to my Gmail when you submit the form.')}</p>
    {ready === false && <p role="status">{t('Analytics are unavailable on this deployment.')}</p>}
    {(ready || enabled) && <button type="button" className="button" onClick={toggle}>{t(enabled ? 'Disable analytics' : 'Allow optional analytics')}</button>}
    <h3 className="install-title">{t('Install portfolio')}</h3>
    <p>{t('In iPhone Safari, use Share → Add to Home Screen. In other supported browsers, use the browser’s install option.')}</p>
    {installPrompt && <button className="button primary" type="button" onClick={onInstall}>{t('Install portfolio')}</button>}
  </Modal>;
}
