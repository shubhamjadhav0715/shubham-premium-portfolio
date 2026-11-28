import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import { connectPortfolioSound, createPortfolioSound, readSoundPreference, saveSoundPreference } from './sound.js';

const github = 'https://github.com/shubhamjadhav0715';
const email = 'shubhamjadhav0715@gmail.com';
const businessEnquiry = 'Hi Shubham, I have a business enquiry and would like to discuss a potential project with you.';
const businessWhatsApp = 'https://wa.me/917744040513?text=' + encodeURIComponent(businessEnquiry);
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

function Portrait() {
  function tilt(event) {
    if (event.pointerType !== 'mouse') return;
    const stage = event.currentTarget;
    const rect = stage.getBoundingClientRect();
    stage.style.setProperty('--rx', (0.5 - (event.clientY - rect.top) / rect.height) * 14 + 'deg');
    stage.style.setProperty('--ry', ((event.clientX - rect.left) / rect.width - 0.5) * 14 + 'deg');
  }

  function reset(event) {
    event.currentTarget.style.removeProperty('--rx');
    event.currentTarget.style.removeProperty('--ry');
  }

  return <div className="portrait-stage" onPointerMove={tilt} onPointerLeave={reset}>
    <div className="orbit orbit-a" aria-hidden="true" />
    <div className="orbit orbit-b" aria-hidden="true" />
    <figure className="portrait">
      <img src="/portrait.jpg" width="654" height="699" alt="Portrait of Shubham Jadhav" fetchPriority="high" />
      <figcaption>Pune, India</figcaption>
    </figure>
  </div>;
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

  useEffect(() => {
    const controller = new AbortController();
    fetch('https://api.github.com/users/shubhamjadhav0715/repos?sort=pushed&per_page=30', { signal: controller.signal })
      .then(response => response.ok ? response.json() : [])
      .then(data => setRepos(data.filter(repo => !repo.fork && !repo.archived).slice(0, 6)))
      .catch(() => {});
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-15% 0px -62%' });
    document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
    function keyboard(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (assistant.current.open) assistant.current.close();
        if (commands.current.open) commands.current.close();
        else commands.current.showModal();
      }
      if (event.key === 'Escape') setMenu(false);
    }
    window.addEventListener('keydown', keyboard);
    return () => {
      controller.abort();
      observer.disconnect();
      window.removeEventListener('keydown', keyboard);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
  }, [light]);

  useEffect(() => connectPortfolioSound(audio), [audio]);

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
    <a className="skip" href="#main">Skip to content</a>
    <header className="site-header">
      <div className="header-inner">
        <a className="logo" href="#home" aria-label="Shubham Jadhav home">SJ<span>.</span></a>
        <button className="mobile toggle" aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(!menu)}>
          {menu ? 'Close' : 'Menu'}
        </button>
        <nav id="navigation" className={menu ? 'open' : ''} aria-label="Main navigation">
          {sections.map(section => {
            const id = section.toLowerCase();
            return <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}
              onClick={() => setMenu(false)}>{section}</a>;
          })}
        </nav>
        <button className="toggle theme" type="button" onClick={() => setLight(!light)} aria-label="Toggle light theme"
          aria-pressed={light}>{light ? '☾' : '☼'}</button>
        <button className="toggle shortcut" type="button" onClick={() => commands.current.showModal()}
          aria-label="Open command palette">⌘ K</button>
      </div>
    </header>

    <main id="main">
      <section className="hero" id="home">
        <div className="hero-copy">
          <p className="eyebrow availability">Available for opportunities</p>
          <h1>Shubham<br /> <span>Jadhav.</span></h1>
          <p className="role">Full-stack web developer</p>
          <p className="intro">BCA graduate building web applications and exploring interactive 3D experiences with Three.js.</p>
          <div className="actions">
            <a className="button primary" href="#projects">Explore projects ↗</a>
            <a className="button" href="#contact">Get in touch</a>
          </div>
        </div>
        <Portrait />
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
          {Object.entries(skills).map(([group, items]) => <article className="card" key={group}>
            <h3>{group}</h3>
            <ul className="chips">{items.map(item => <li key={item}>{item}</li>)}</ul>
          </article>)}
        </div>
      </Section>

      <Section id="projects" eyebrow="Selected work" title="Projects">
        <div className="grid">
          {projects.map(project => <article className="card project" key={project.repo}>
            <p className="eyebrow">{project.type}</p>
            <h3>{project.name}</h3>
            <p>{project.description}</p>
            <a className="text-link" href={github + '/' + project.repo}>View source <span aria-hidden="true">↗</span></a>
          </article>)}
        </div>
      </Section>

      <Section id="education" eyebrow="Education" title="Education & résumé">
        <article className="card education">
          <div>
            <h3>Bachelor of Computer Applications</h3>
            <p>Savitribai Phule Pune University</p>
          </div>
          <button className="button" onClick={() => window.print()}>Print résumé</button>
        </article>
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

    <a className="business-float" href={businessWhatsApp} aria-label="Chat on WhatsApp Business">
      <span className="business-icon" aria-hidden="true">
        <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.5 11.7a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L4 20.5l1.2-4.2A8.5 8.5 0 1 1 20.5 11.7Z" />
          <path d="M10 8.5h2.8a1.7 1.7 0 1 1 0 3.4H10m0 0h3.1a1.9 1.9 0 1 1 0 3.8H10V8.5" />
        </svg>
      </span>
      <span className="business-float-label">WhatsApp Business</span>
    </a>

    <dialog ref={commands} className="dialog" aria-labelledby="commands-title">
      <div className="dialog-header"><h2 id="commands-title">Jump to section</h2>
        <form method="dialog"><button className="toggle">Close</button></form>
      </div>
      {sections.map(section => <a key={section} href={'#' + section.toLowerCase()}
        onClick={() => commands.current.close()}>{section}</a>)}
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
