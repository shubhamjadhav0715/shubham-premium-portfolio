import { limiter } from '../lib/request.js';

const user = 'shubhamjadhav0715';
const root = 'https://api.github.com/users/' + user;
const rateLimited = limiter(24);
const ttl = 10 * 60 * 1000;
let cached;
let pending;

async function get(path) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'SJ-Portfolio', 'X-GitHub-Api-Version': '2022-11-28' };
  if (process.env.GITHUB_PUBLIC_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_PUBLIC_TOKEN;
  const response = await fetch(root + path, { headers, signal: AbortSignal.timeout(6500) });
  if (!response.ok) throw new Error('GitHub unavailable');
  return response.json();
}

export async function snapshot(load = get) {
  const [profile, first, events] = await Promise.all([
    load(''),
    load('/repos?per_page=100&page=1&sort=updated'),
    load('/events/public?per_page=30').catch(() => null),
  ]);
  const total = Math.max(0, Number(profile.public_repos) || 0);
  const more = await Promise.all(Array.from({ length: Math.min(2, Math.max(0, Math.ceil(total / 100) - 1)) },
    (_, index) => load('/repos?per_page=100&sort=updated&page=' + (index + 2)).catch(() => [])));
  const repos = [...new Map(first.concat(...more).map(repo => [repo.id, repo])).values()];
  const languages = {};
  for (const repo of repos) {
    if (repo.language) languages[repo.language] = (languages[repo.language] || 0) + 1;
  }
  return {
    checkedAt: new Date().toISOString(),
    publicRepos: total,
    sampledRepos: repos.length,
    stars: repos.reduce((totalStars, repo) => totalStars + repo.stargazers_count, 0),
    forks: repos.reduce((totalForks, repo) => totalForks + repo.forks_count, 0),
    languages: Object.entries(languages).sort((a,b) => b[1]-a[1]),
    repos: repos.slice(0, 7).map(repo => ({
      name: repo.name, url: repo.html_url, description: repo.description,
      updated: repo.updated_at, language: repo.language, stars: repo.stargazers_count,
    })),
    activity: events?.map(event => ({ id: event.id, type: event.type, repo: event.repo?.name, date: event.created_at })) ?? null,
  };
}

export default async function github(req, res) {
  if (req.method !== 'GET') return res.setHeader('Allow', 'GET').status(405).end();
  if (rateLimited(req)) return res.setHeader('Cache-Control', 'no-store').status(429).json({ error: 'Rate limit' });
  try {
    if (!cached || Date.now() - Date.parse(cached.checkedAt) > ttl) {
      pending ||= snapshot().then(data => { cached = data; }).finally(() => { pending = undefined; });
      await pending;
    }
    res.setHeader('Cache-Control', 'public, max-age=120, s-maxage=600, stale-while-revalidate=600');
    return res.status(200).json(cached);
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    return cached ? res.status(200).json({ ...cached, stale: true }) : res.status(503).json({ error: 'GitHub unavailable' });
  }
}
