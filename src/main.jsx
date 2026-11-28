import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import { Ambient, AnimatedRole, BottomNav, Icon, Logo, Portrait, Preloader, SkillGroup } from './visuals.jsx';
import { connectVisualEffects } from './effects.js';
import { connectPortfolioSound, createPortfolioSound, readSoundPreference, saveSoundPreference } from './sound.js';

const github = 'https://github.com/shubhamjadhav0715';
const email = 'shubhamjadhav0715@gmail.com';
const businessEnquiry = 'Hi Shubham, I have a business enquiry and would like to discuss a potential project with you.';
const businessWhatsApp = 'https://wa.me/917744040512?text=' + encodeURIComponent(businessEnquiry);
const sections = ['About', 'Skills', 'Projects', 'Education', 'GitHub', 'Contact'];
const skills = {
  Frontend: ['HTML', 'CSS', 'JavaScript', 'React', 'Three.js'],
  Backend: ['Node.js', 'Express', 'PHP', 'Python', 'REST APIs'],
  Data: ['MySQL', 'MongoDB', 'SQL'],
};
const projects = [
  {
    name: 'CodeShare', repo: 'CodeShare', type: 'MERN',
    description: 'A collaborative code editor with real-time editing, user authentication, project management, and chat.',
  },
  {
    name: 'Scholarship Portal', repo: 'SCOLORSHIP-APPLICATION-WEBSITE-', type: 'PHP · MySQL',
    description: 'An online scholarship application portal with applicant registration, login, and an application form.',
  },
  {
    name: 'AthleteIQ', repo: 'athleteiq', type: 'MERN',
    description: 'A coaching and training platform for managing training plans and tracking athlete performance.',
  },
];

const searchItems = [
  { label: 'Home', id: 'home', type: 'Section' },
  ...sections.map(label => ({ label, id: label.toLowerCase(), type: 'Section' })),
  ...projects.map(project => ({ label: project.name, id: project.repo.toLowerCase(), type: 'Project' })),
  ...Object.entries(skills).flatMap(([group, items]) =>
    items.map(label => ({ label, id: 'skill-' + group.toLowerCase(), type: 'Skill' }))),
];

function PortfolioSearch({ dialog }) {
  const [query, setQuery] = useState('');
  const results = searchItems.filter(item => item.label.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8);

  function search(event) {
    event.preventDefault();
    if (!results.length) return;
    dialog.current.close();
    window.location.hash = results[0].id;
  }

  return <dialog ref={dialog} className="dialog search-dialog" aria-labelledby="commands-title" onClose={() => setQuery('')}>
    <div className="dialog-header"><h2 id="commands-title">Search portfolio</h2>
      <form method="dialog"><button className="toggle">Close</button></form>
    </div>
    <form role="search" onSubmit={search}>
      <label><span className="visually-hidden">Find a section, project, or skill</span>
        <input type="search" placeholder="Search sections, projects, and skills" value={query}
          onChange={event => setQuery(event.target.value)} autoFocus />
      </label>
    </form>
    <ul className="search-results">
      {results.map(item => <li key={item.label}><a href={'#' + item.id} onClick={() => dialog.current.close()}>
        <span>{item.label}</span><small>{item.type}</small>
      </a></li>)}
    </ul>
    {!results.length && <p role="status">No results found.</p>}
  </dialog>;
}

function Section({ id, eyebrow, title, children }) {
  return <section id={id} className="section" aria-labelledby={id + '-title'}>
    <p className="eyebrow">{eyebrow}</p>
    <h2 id={id + '-title'}>{title}</h2>
    {children}
  </section>;
}

function ContactForm() {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function send(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (busy) return;
    setBusy(true);
    setStatus('Sending…');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        signal: controller.signal,
      });
      if (response.ok) {
        form.reset();
        setStatus('Message sent.');
      } else if (response.status === 400) {
        setStatus('Check the details in each field and try again.');
      } else if (response.status === 429) {
        setStatus('Too many attempts. Wait a minute and try again.');
      } else {
        setStatus('Delivery is unavailable. You can email me directly.');
      }
    } catch {
      setStatus('Delivery could not be confirmed. You can email me directly.');
    } finally {
      clearTimeout(timeout);
      setBusy(false);
    }
  }

  return <form className="contact-form" onSubmit={send}>
    <div className="form-row">
      <label>Name<input name="name" autoComplete="name" maxLength={150} required /></label>
      <label>Email<input name="email" type="email" autoComplete="email" maxLength={150} required /></label>
    </div>
    <label>Subject<input name="subject" maxLength={150} required /></label>
    <label>Message<textarea name="message" rows="5" maxLength={3000} required /></label>
    <div className="trap" aria-hidden="true">
      <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
    <button className="button primary" disabled={busy}>{busy ? 'Sending…' : 'Send message ↗'}</button>
    <p className="form-status" role="status">{status}</p>
  </form>;
}

function App() {
  const [menu, setMenu] = useState(false);
  const [light, setLight] = useState(false);
  const [active, setActive] = useState('');
  const [repos, setRepos] = useState([]);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('Ask about skills, education, hiring, or contact.');
  const [sound, setSound] = useState(readSoundPreference);
  const [audio] = useState(() => createPortfolioSound(sound));
  const commands = useRef(null);
  const assistant = useRef(null);
  const resume = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch('https://api.github.com/users/shubhamjadhav0715/repos?sort=pushed&per_page=30', { signal: controller.signal })
      .then(response => response.ok ? response.json() : [])
      .then(data => setRepos(data.filter(repo => !repo.fork && !repo.archived).slice(0, 6)))
      .catch(() => {});
    function keyboard(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setMenu(false);
        if (assistant.current.open) assistant.current.close();
        if (resume.current.open) resume.current.close();
        if (commands.current.open) commands.current.close();
        else commands.current.showModal();
      }
      if (event.key === 'Escape') setMenu(false);
    }
    window.addEventListener('keydown', keyboard);
    return () => {
      controller.abort();
      window.removeEventListener('keydown', keyboard);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
  }, [light]);

  useEffect(() => connectPortfolioSound(audio), [audio]);
  useEffect(() => connectVisualEffects(setActive), []);

  function toggleSound() {
    const enabled = !sound;
    audio.setEnabled(enabled);
    setSound(enabled);
    saveSoundPreference(enabled);
    if (enabled) {
      audio.unlock();
      audio.play('button');
    }
  }

  function ask(event) {
    event.preventDefault();
    const query = question.toLowerCase();
    const responses = [
      ['skill', Object.values(skills).flat().join(', ')],
      ['education', 'BCA, Savitribai Phule Pune University'],
      ['contact', email],
      ['hire', 'Open to jobs and freelance opportunities.'],
    ];
    setAnswer(responses.find(([topic]) => query.includes(topic))?.[1] ??
      'Try asking about skills, education, hiring, or contact.');
    setQuestion('');
  }

  return <>
    <Ambient />
    <Preloader />
    <a className="skip" href="#main">Skip to content</a>
    <header className="site-header">
      <div className="header-inner">
        <Logo />
        <nav id="navigation" className={menu ? 'open' : ''} aria-label="Main navigation">
          {sections.map(section => {
            const id = section.toLowerCase();
            return <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}
              onClick={() => setMenu(false)}>{section}</a>;
          })}
        </nav>
        <div className="header-actions">
          <button className="icon-button" type="button" onClick={() => {
            setMenu(false);
            commands.current.showModal();
          }} aria-label="Search portfolio" aria-keyshortcuts="Control+K Meta+K" title="Search portfolio">
            <Icon name="search" />
          </button>
          <button className="icon-button" type="button" onClick={() => setLight(!light)}
            aria-label="Toggle light theme" title="Toggle theme" aria-pressed={light}>
            <Icon name={light ? 'moon' : 'sun'} />
          </button>
          <button className="icon-button header-sound" type="button" data-sound-toggle aria-label="Sound effects"
            title={sound ? 'Sound on' : 'Sound off'} aria-pressed={sound} onClick={toggleSound}>
            <Icon name={sound ? 'volume' : 'mute'} />
          </button>
          <button className="mobile icon-button hamburger" type="button" aria-label={menu ? 'Close menu' : 'Open menu'}
            aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(!menu)}>
            <span aria-hidden="true"><i /><i /><i /></span>
          </button>
        </div>
        <div className="scroll-progress" aria-hidden="true"><span /></div>
      </div>
    </header>

    <main id="main">
      <section className="hero" id="home" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow availability">Available for opportunities</p>
          <h1 id="hero-title">Shubham <span>Jadhav.</span></h1>
          <AnimatedRole />
          <p className="intro">BCA graduate building web applications and exploring interactive 3D experiences with Three.js.</p>
        </div>
        <Portrait />
        <div className="actions">
          <a className="button primary" href="#projects" data-magnetic>Explore projects <Icon name="arrow" size={15} /></a>
          <a className="button" href="#contact" data-magnetic>Get in touch</a>
        </div>
      </section>

      <Section id="about" eyebrow="About me" title="From idea to web app">
        <div className="about-layout">
          <p className="lede">I’m a developer based in Pune with a BCA from Savitribai Phule Pune University. My projects span frontend interfaces, backend APIs, and databases.</p>
          <article className="terminal">
            <p><span aria-hidden="true">$ </span>whoami</p>
            <p>Shubham Jadhav</p>
            <button className="text-button" onClick={() => assistant.current.showModal()}>Open interactive terminal ↗</button>
          </article>
        </div>
      </Section>

      <Section id="skills" eyebrow="Skills" title="Technology stack">
        <div className="grid">
          {Object.entries(skills).map(([group, items]) => <SkillGroup key={group} group={group} items={items} />)}
        </div>
      </Section>

      <Section id="projects" eyebrow="Selected work" title="Projects">
        <div className="grid">
          {projects.map(project => <article className="card project" id={project.repo.toLowerCase()} key={project.repo}>
            <p className="eyebrow">{project.type}</p>
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            <a className="text-link" href={github + '/' + project.repo}>View source <span aria-hidden="true">↗</span></a>
          </article>)}
        </div>
      </Section>

      <Section id="education" eyebrow="Education" title="Education & résumé">
        <div className="timeline">
          <span className="timeline-marker"><Icon name="education" size={23} /></span>
          <article className="card education">
            <div>
              <h3>Bachelor of Computer Applications</h3>
              <p>Savitribai Phule Pune University</p>
            </div>
            <div className="resume-actions">
              <button className="button primary" onClick={() => resume.current.showModal()}>View digital résumé</button>
              <button className="button" onClick={() => window.print()}>Print résumé</button>
            </div>
          </article>
        </div>
      </Section>

      <Section id="github" eyebrow="GitHub" title="Public repositories">
        <div className="grid">
          {(repos.length ? repos : projects.map(project => ({
            id: project.repo, name: project.repo, html_url: github + '/' + project.repo,
          }))).map(repo => <article className="card repository" key={repo.id}>
            <h3><a href={repo.html_url}>{repo.name} <span aria-hidden="true">↗</span></a></h3>
            {repo.language && <p>{repo.language}</p>}
          </article>)}
        </div>
        <a className="text-link profile-link" href={github}>View GitHub profile ↗</a>
      </Section>

      <Section id="contact" eyebrow="Contact" title="Let’s work together">
        <div className="contact-layout">
          <div className="contact-links">
            <p>For job opportunities or freelance work, send a message or reach me directly.</p>
            <a href={'mailto:' + email}>{email}</a>
            <a href="https://www.linkedin.com/in/shubhamjadhav7066149532">LinkedIn ↗</a>
            <a href="https://wa.me/917066149532">Personal WhatsApp ↗</a>
            <a href={businessWhatsApp}>Business Enquiries on WhatsApp ↗</a>
          </div>
          <ContactForm />
        </div>
      </Section>
    </main>

    <footer>
      <p>© {new Date().getFullYear()} Shubham Jadhav</p>
      <div className="footer-actions">
        <button className="text-button sound-toggle" type="button" data-sound-toggle
          aria-label="Sound effects" aria-pressed={sound} onClick={toggleSound}>
          <span className="sound-bars" aria-hidden="true"><i /><i /><i /></span>
          Sound {sound ? 'on' : 'off'}
        </button>
        <button className="text-button" onClick={() => assistant.current.showModal()}>Ask SJ</button>
      </div>
    </footer>

    <BottomNav active={active} onNavigate={() => setMenu(false)} />
    <a className="business-float" href={businessWhatsApp} aria-label="Chat on WhatsApp Business"
      aria-describedby="business-tooltip">
      <span className="business-tooltip" id="business-tooltip" role="tooltip">Let’s Talk Business</span>
      <span className="business-icon" aria-hidden="true">
        <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.5 11.7a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L4 20.5l1.2-4.2A8.5 8.5 0 1 1 20.5 11.7Z" />
          <path d="M10 8.5h2.8a1.7 1.7 0 1 1 0 3.4H10m0 0h3.1a1.9 1.9 0 1 1 0 3.8H10V8.5" />
        </svg>
      </span>
      <span className="business-float-label">WhatsApp Business</span>
    </a>

    <PortfolioSearch dialog={commands} />
    <dialog ref={resume} className="dialog resume-dialog" aria-labelledby="resume-title">
      <div className="dialog-header"><h2 id="resume-title">Shubham Jadhav</h2>
        <form method="dialog"><button className="toggle">Close</button></form>
      </div>
      <p>Full-stack web developer · Pune, India</p>
      <div className="resume-details">
        <h3>Education</h3>
        <p>Bachelor of Computer Applications · Savitribai Phule Pune University</p>
        <h3>Technology stack</h3>
        <ul className="chips">{Object.values(skills).flat().map(skill => <li key={skill}>{skill}</li>)}</ul>
        <h3>Selected projects</h3>
        <ul className="resume-projects">{projects.map(project => <li key={project.repo}>
          <a className="text-link" href={github + '/' + project.repo}>{project.name} ↗</a>
        </li>)}</ul>
      </div>
      <button className="button primary" onClick={() => {
        resume.current.close();
        window.print();
      }}>Print résumé</button>
    </dialog>
    <dialog ref={assistant} className="dialog" aria-labelledby="assistant-title">
      <div className="dialog-header"><h2 id="assistant-title">Ask SJ</h2>
        <form method="dialog"><button className="toggle">Close</button></form>
      </div>
      <p aria-live="polite">{answer}</p>
      <form onSubmit={ask}>
        <label>Question<input value={question} onChange={event => setQuestion(event.target.value)} required /></label>
        <button className="button">Ask</button>
      </form>
    </dialog>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
