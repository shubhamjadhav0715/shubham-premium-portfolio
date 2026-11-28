import React, { useEffect, useRef, useState } from 'react';
import { businessMessage, businessWhatsApp, categories, education, email, github, linkedin, localizedPath,
  objective, personalWhatsApp, projects, services, skills, summary } from './content.js';
import { useLanguage } from './i18n.jsx';
import { analyticsId, track } from './analytics-client.js';
import { Icon } from './visuals.jsx';

export function Section({ id, eyebrow, title, children }) {
  const { t } = useLanguage();
  return <section id={id} className="section" aria-labelledby={id + '-title'}>
    <p className="eyebrow">{t(eyebrow)}</p>
    <h2 id={id + '-title'}>{t(title)}</h2>
    {children}
  </section>;
}

export function Modal({ dialog, title, id, className = '', children, onClose }) {
  const { t } = useLanguage();
  return <dialog ref={dialog} className={'dialog '+className} onClose={onClose} aria-labelledby={id}>
    <div className="dialog-header"><h2 id={id}>{title}</h2>
      <form method="dialog"><button className="toggle">{t('Close')}</button></form>
    </div>
    {children}
  </dialog>;
}

export function enquiryUrl(message) {
  return businessWhatsApp + '?text=' + encodeURIComponent(message);
}

export function Services({ requestQuote }) {
  const { t } = useLanguage();
  return <Section id="services" eyebrow="Services" title="Services for businesses">
    <div className="grid service-grid">
      {services.map(service => <article className="card service-card" key={service.id} id={'service-' + service.id}>
        <div className="skill-title"><span className="skill-icon"><Icon name={service.icon} size={22} /></span>
          <h3>{t(service.title)}</h3>
        </div>
        <p>{t(service.description)}</p>
        <p className="deliverables">{t(service.deliverables)}</p>
        <a className="text-link" href="#contact" onClick={() => requestQuote(service.id)}>{t('Request a quote')} <Icon name="arrow" size={15} /></a>
      </article>)}
    </div>
  </Section>;
}

export function Projects() {
  const { t } = useLanguage();
  const [filter,setFilter] = useState('all');
  const [selected,setSelected] = useState(null);
  const dialog = useRef(null);
  const groups = [['all','All'],['full','Full-stack'],['web','Web interfaces']];
  useEffect(() => {
    function revealProject() {
      if (filter === 'all') return;
      const project = projects.find(item => '#' + item.repo.toLowerCase() === location.hash);
      if (!project || project.group === filter) return;
      setFilter('all');
      requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(project.repo.toLowerCase())?.scrollIntoView()));
    }
    window.addEventListener('hashchange',revealProject);
    return () => window.removeEventListener('hashchange',revealProject);
  }, [filter]);
  function open(project) {
    setSelected(project);
    dialog.current.showModal();
    track('project');
  }
  return <Section id="projects" eyebrow="Selected work" title="Projects">
    <div className="filters">
      {groups.map(([id,label]) => <button type="button" className="toggle" key={id} aria-pressed={id===filter} onClick={() => setFilter(id)}>{t(label)}</button>)}
    </div>
    <div className="grid project-grid">
      {projects.filter(project => filter === 'all' || project.group === filter).map(project => <article className="card project" id={project.repo.toLowerCase()} key={project.id}>
        {project.image && <img className="project-preview" src={project.image} alt={project.name + ' · ' + t('Project preview')} width="960" height="540" loading="lazy" decoding="async" />}
        <h3>{project.name}</h3>
        <p>{t(project.description)}</p>
        <ul className="chips">{project.stack.slice(0,4).map(technology => <li key={technology}>{technology}</li>)}</ul>
        <div className="project-actions">
          <button className="button" type="button" onClick={() => open(project)}>{t('View case study')}</button>
          <a className="text-link" href={github + '/' + project.repo} onClick={() => track('project')}>{t('View source')} <Icon name="arrow" size={14} /></a>
        </div>
      </article>)}
    </div>
    <Modal dialog={dialog} title={selected?.name ?? t('Projects')} id="case-title" className="case-dialog">
      {selected && <>
        {selected.image && <img className="case-preview" src={selected.image} width="960" height="540" alt={selected.name + ' · ' + t('Project preview')} decoding="async" />}
        <p>{t(selected.description)}</p>
        <ul className="chips">{selected.stack.map(technology => <li key={technology}>{technology}</li>)}</ul>
        <dl className="case-details">
          {[
            ['Problem and objective', selected.problem], ['Approach and architecture', selected.approach],
            ['Features', selected.features], ['Challenge and solution', selected.challenge],
            ['Project status', 'Source available on GitHub'],
          ].filter(([, value]) => value).map(([label,value]) => <div key={label}><dt>{t(label)}</dt><dd>{t(value)}</dd></div>)}
        </dl>
        <a className="button primary" href={github + '/' + selected.repo} onClick={() => track('project')}>{t('View source')}</a>
        {selected.demo && <a className="button" href={selected.demo}>{t('View live demo')}</a>}
      </>}
    </Modal>
  </Section>;
}

export function CvLink({ className = 'button', label = 'Download PDF (English)' }) {
  const { t } = useLanguage();
  return <a className={className} href="/shubham-jadhav-resume.pdf" download onClick={() => track('resume')}>{t(label)}</a>;
}

export function ResumeContent({ business }) {
  const { t } = useLanguage();
  return <div className="resume-details">
    <p>{t('Software Engineer')} · {t('Pune, India')}</p>
    <p className="resume-contacts"><a href={'mailto:'+email}>{email}</a><a href={github}>GitHub</a><a href={linkedin}>LinkedIn</a></p>
    <h3>{t('Professional summary')}</h3><p>{t(summary)}</p>
    <h3>{t('Career objectives')}</h3><p>{business ? t(objective) : t('Available for opportunities')}</p>
    <h3>{t('Education')}</h3><ul>{education.map(({degree,detail}) => <li key={degree[0]}>{t(degree)} · {t(detail)}</li>)}</ul>
    <h3>{t('Technical skills')}</h3>
    <ul>{Object.entries(skills).map(([group,items]) => <li key={group}><strong>{t(group)}</strong> · {items.join(', ')}</li>)}</ul>
    <h3>{t('Selected work')}</h3>
    <ul>{projects.map(project => <li key={project.id}><a href={github + '/' + project.repo}>{project.name}</a> · {t(project.description)}</li>)}</ul>
  </div>;
}

export function Education({ business }) {
  const { t, language } = useLanguage();
  const dialog = useRef(null);
  return <Section id="education" eyebrow="Education" title="Education & résumé">
    <div className="education-grid">
      {education.map(({degree,detail}) => <article className="card education-item" key={degree[0]}>
        <span className="timeline-marker"><Icon name="education" size={20} /></span>
        <div><h3>{t(degree)}</h3><p>{t(detail)}</p></div>
      </article>)}
    </div>
    <div className="resume-actions">
      <button className="button primary" type="button" onClick={() => dialog.current.showModal()}>{t('View digital résumé')}</button>
      <CvLink />
      <a className="button" href={localizedPath(language,true)}>{t('Shareable résumé')}</a>
      <button className="text-button" type="button" onClick={() => window.print()}>{t('Print résumé')}</button>
    </div>
    <Modal dialog={dialog} title={t('Shubham Jadhav')} id="resume-title" className="resume-dialog">
      <ResumeContent business={business} />
      <div className="resume-actions"><CvLink />
        <button className="button" type="button" onClick={() => { dialog.current.close(); window.print(); }}>{t('Print résumé')}</button>
      </div>
    </Modal>
  </Section>;
}

const eventLabels = {
  PushEvent: ['Pushed changes', 'बदल पुश केले', 'बदलाव पुश किए'],
  CreateEvent: ['Created', 'तयार केले', 'बनाया'],
  PullRequestEvent: ['Pull request', 'पुल रिक्वेस्ट', 'पुल रिक्वेस्ट'],
  IssuesEvent: ['Issue activity', 'इश्यू हालचाल', 'इश्यू गतिविधि'],
  WatchEvent: ['Starred', 'स्टार दिला', 'स्टार किया'],
  ForkEvent: ['Forked', 'फोर्क केले', 'फ़ोर्क किया'],
};

export function GitHubDashboard() {
  const { t, locale } = useLanguage();
  const [data,setData] = useState(null);
  const [error,setError] = useState(false);
  const [request,setRequest] = useState(0);
  const view = useRef(null);
  const [near,setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); observer.disconnect(); }
    }, { rootMargin:'550px' });
    observer.observe(view.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    const controller = new AbortController();
    fetch('/api/github', { signal:controller.signal }).then(response => {
      if (!response.ok) throw new Error('GitHub unavailable');
      return response.json();
    }).then(setData).catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [near,request]);
  const number = value => new Intl.NumberFormat(locale).format(value);
  const date = value => new Intl.DateTimeFormat(locale,{ dateStyle:'medium' }).format(new Date(value));
  const sampled = data?.sampledRepos !== data?.publicRepos;
  const activity = data?.activity;
  const days = activity?.reduce((values,item) => {
    const date = item.date.slice(0,10);
    values[date] = (values[date] || 0) + 1;
    return values;
  },{});
  return <Section id="github" eyebrow="GitHub" title="Live GitHub dashboard">
    <div ref={view} className="github-dashboard">
      {!data && <p role="status">{t(error ? 'GitHub data is temporarily unavailable.' : 'Loading GitHub data…')}</p>}
      {error && !data && <button className="button" type="button" onClick={() => { setError(false); setRequest(i=>i+1); }}>{t('Try again')}</button>}
      {data && <>
        <div className="repo-stats">{[['Repositories',data.publicRepos],['Stars',data.stars],['Forks',data.forks]].map(([label,value]) =>
          <div className="card stat" key={label}><strong>{number(value)}</strong><span>{t(label)}</span></div>)}</div>
        {sampled && <p>{t(['Stars, forks and languages cover the repositories in the current snapshot.', 'स्टार्स, फोर्क्स आणि भाषा सध्याच्या स्नॅपशॉटमधील रिपॉझिटरीजपुरत्या आहेत.', 'स्टार, फ़ोर्क और भाषाएँ वर्तमान स्नैपशॉट की रिपॉज़िटरी तक सीमित हैं।'])}</p>}
        <p className="github-updated">{t('Updated')}: <time dateTime={data.checkedAt}>{new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short'}).format(new Date(data.checkedAt))}</time>{data.stale ? ' · ' + t('GitHub data is temporarily unavailable.') : ''}</p>
        <div className="github-grid">
          <div><h3>{t('Latest repositories')}</h3>
            <ul className="compact-repos">{data.repos.map(repo => <li key={repo.name}>
              <a href={repo.url}>{repo.name} <Icon name="arrow" size={13} /></a>
              {repo.description && <p>{repo.description}</p>}
              <small>{[repo.language,date(repo.updated)].filter(Boolean).join(' · ')}</small>
            </li>)}</ul>
          </div>
          <div><h3>{t('Primary languages by repository count')}</h3>
            <ul className="language-chart">{data.languages.map(([language,count]) => <li key={language}><span>{language}</span>
              <meter min="0" max={Math.max(1,...data.languages.map(([,n])=>n))} value={count} aria-label={language}>{count}</meter>
              <span>{number(count)}</span></li>)}</ul>
            {activity && <><h3>{t('Public activity')}</h3>
              {!activity.length && <p>{t('No recent public events returned.')}</p>}
              <ul className="recent-activity">{activity.slice(0,6).map(event =>
                <li key={event.id}><time dateTime={event.date}>{date(event.date)}</time> {t(eventLabels[event.type] || event.type)} · {event.repo}</li>)}</ul>
              {!!Object.keys(days).length && <div className="activity-days"><h4>{t('Public activity by day')}</h4>
                <ul>{Object.entries(days).sort(([a],[b]) => b.localeCompare(a)).map(([day,count]) =>
                  <li key={day}><time dateTime={day}>{date(day)}</time> · {number(count)}</li>)}</ul></div>}
            </>}
          </div>
        </div>
      </>}
      <a className="text-link" href={github}>{t('View GitHub profile')} <Icon name="arrow" size={14} /></a>
    </div>
  </Section>;
}

export function ContactForm({ quote, business }) {
  const { t } = useLanguage();
  const [status,setStatus] = useState('');
  const [busy,setBusy] = useState(false);
  const formRef = useRef(null);
  const service = services.find(item => item.id === quote);
  useEffect(() => {
    if (!service) return;
    const form = formRef.current;
    form.elements.category.setCustomValidity('');
    form.elements.category.value = 'business';
    form.elements.subject.value = t('Request a quote for') + ': ' + t(service.title);
  }, [service]);
  async function send(event) {
    event.preventDefault();
    if (busy) return;
    const form=event.currentTarget;
    if (!form.checkValidity()) return;
    setBusy(true);
    setStatus('Sending…');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 14000);
    try {
      const response = await fetch('/api/contact', {
        method:'POST', headers:{ 'Content-Type':'application/json' }, signal:controller.signal,
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), analyticsConsent:Boolean(analyticsId()) }),
      });
      if (response.ok) { form.reset(); setStatus('Message sent.'); }
      else if (response.status===400) setStatus('Check the details in each field and try again.');
      else if (response.status===429) setStatus('Too many attempts. Wait a minute and try again.');
      else setStatus('Delivery is unavailable. You can email me directly.');
    } catch { setStatus('Delivery could not be confirmed. You can email me directly.'); }
    finally { clearTimeout(timeout); setBusy(false); }
  }
  function invalid(event) {
    const field = event.target;
    field.setCustomValidity('');
    if (field.validity.valueMissing) field.setCustomValidity(t('Required field.'));
    else if (field.validity.typeMismatch) field.setCustomValidity(t('Enter a valid email address.'));
  }
  return <form className="contact-form" ref={formRef} onSubmit={send} onInvalid={invalid} onInput={event => event.target.setCustomValidity('')}>
    {service && <p className="quote-state">{t('Request a quote for')}: <strong>{t(service.title)}</strong></p>}
    <div className="form-row">
      <label>{t('Full name')}<input name="name" autoComplete="name" placeholder={t('Your name')} maxLength={150} required /></label>
      <label>{t('Email')}<input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={150} required /></label>
      <label>{t('Enquiry category')}<select name="category" defaultValue="" required>
        <option value="" disabled>{t('Choose a category')}</option>
        {Object.entries(categories).filter(([id]) => business || !['business','freelance'].includes(id)).map(([id,label]) => <option value={id} key={id}>{t(label)}</option>)}
      </select></label>
      <label>{t('Subject')}<input name="subject" placeholder={t('What would you like to discuss?')} maxLength={150} required /></label>
    </div>
    <label>{t('Message')}<textarea name="message" rows="3" placeholder={t('Tell me a little about your enquiry.')} maxLength={3000} required /></label>
    <div className="trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    <div className="form-actions">
      <button className="button primary" disabled={busy}>{t(busy ? 'Sending…' : 'Send message')} {busy && <span className="spinner" aria-hidden="true" />}</button>
      {service && <a className="text-link" href={enquiryUrl(t(businessMessage) + ' ' + t('Request a quote for') + ': ' + t(service.title))}
        onClick={() => track('business')}>{t('Discuss your request on Business WhatsApp')}</a>}
    </div>
    <p className="form-status" role="status">{status && t(status)}</p>
  </form>;
}

export function Contact({ quote, business }) {
  const { t } = useLanguage();
  return <Section id="contact" eyebrow="Contact" title="Let’s work together">
    <div className="contact-layout">
      <div className="contact-links">
        {business && <p>{t('Send a message for job opportunities, freelance projects, or business enquiries.')}</p>}
        <a href={'mailto:' + email}><Icon name="contact" size={17} />{email}</a>
        <a href={linkedin}><Icon name="arrow" size={16} />LinkedIn</a>
        <a href={personalWhatsApp}><Icon name="contact" size={17} />{t('Personal WhatsApp')}</a>
        {business && <a href={enquiryUrl(t(businessMessage))} onClick={() => track('business')}><Icon name="contact" size={17} />{t('Business Enquiries on WhatsApp')}</a>}
      </div>
      <ContactForm quote={quote} business={business} />
    </div>
  </Section>;
}
