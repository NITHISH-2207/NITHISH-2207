const root = document.documentElement;
const btnLight = document.getElementById('btnLight');
const btnDark = document.getElementById('btnDark');
const btnDesktop = document.getElementById('btnDesktop');
const btnMobile = document.getElementById('btnMobile');
const readmeBody = document.getElementById('readmeBody');
const dataBadge = document.getElementById('dataBadge');
const provenanceSummary = document.getElementById('provenanceSummary');

let currentTheme = 'light';
let cachedConfig = null;
let cachedLatest = null;

function cardSrc(name) {
  return `/profile/cards/${name}-${currentTheme}.svg`;
}

function imgNode(name, alt, href = null) {
  const img = document.createElement('img');
  img.src = cardSrc(name);
  img.alt = alt;
  img.loading = 'lazy';
  if (!href) return img;
  const a = document.createElement('a');
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.appendChild(img);
  return a;
}

function renderPreview() {
  if (!cachedConfig) return;
  readmeBody.innerHTML = '';

  const full = (name, alt, href = null) => {
    const div = document.createElement('div');
    div.className = 'row-full';
    div.appendChild(imgNode(name, alt, href));
    readmeBody.appendChild(div);
  };

  const heading = (text) => {
    const h = document.createElement('h3');
    h.className = 'section-heading';
    h.textContent = text;
    readmeBody.appendChild(h);
  };

  // 01-03
  full('header', `${cachedConfig.profile.displayName} Header`);
  full('about', 'About NITHISH');
  full('tech-stack', 'Tech Stack');

  // 04 + 05 side-by-side
  const statsRow = document.createElement('div');
  statsRow.className = 'row-split';
  statsRow.appendChild(imgNode('github-stats', 'GitHub Statistics'));
  statsRow.appendChild(imgNode('languages', 'Most Used Languages'));
  readmeBody.appendChild(statsRow);

  // 06
  full('contributions', 'Contribution Activity and Streak');

  // 07 Featured Projects (2x2)
  heading('Featured Projects');
  const projGrid = document.createElement('div');
  projGrid.className = 'row-split';
  for (const p of cachedConfig.projects) {
    projGrid.appendChild(imgNode(`project-${p.id}`, `${p.title} — ${p.subtitle}`, p.verified ? p.url : null));
  }
  readmeBody.appendChild(projGrid);

  // 08-10
  full('leetcode', 'LeetCode Progress', 'https://leetcode.com/u/NITHISH__SELVARAJ/');
  full('achievements', 'Achievements and Certifications');
  full('working-on', 'Currently Working On');

  // 11 Platforms
  heading('Coding & Professional Platforms');
  const codingRow = document.createElement('div');
  codingRow.className = 'row-platforms-5';
  for (const p of cachedConfig.platforms.coding.filter((x) => x.name && x.url)) {
    codingRow.appendChild(imgNode(`platform-${p.id}`, p.name, p.url));
  }
  readmeBody.appendChild(codingRow);

  heading('Beyond Coding: Daily Consistency');
  const dailyRow = document.createElement('div');
  dailyRow.className = 'row-platforms-auto';
  for (const p of cachedConfig.platforms.daily.filter((x) => x.name && x.url)) {
    dailyRow.appendChild(imgNode(`platform-${p.id}`, p.name, p.url));
  }
  readmeBody.appendChild(dailyRow);

  // 12 Footer
  full('footer', 'Terminal Footer');
}

function setTheme(theme) {
  currentTheme = theme;
  root.setAttribute('data-theme', theme);
  btnLight.classList.toggle('active', theme === 'light');
  btnDark.classList.toggle('active', theme === 'dark');
  renderPreview();
}

function setViewport(vp) {
  root.setAttribute('data-viewport', vp);
  btnDesktop.classList.toggle('active', vp === 'desktop');
  btnMobile.classList.toggle('active', vp === 'mobile');
}

btnLight.addEventListener('click', () => setTheme('light'));
btnDark.addEventListener('click', () => setTheme('dark'));
btnDesktop.addEventListener('click', () => setViewport('desktop'));
btnMobile.addEventListener('click', () => setViewport('mobile'));

async function init() {
  const [cfgRes, latestRes] = await Promise.all([
    fetch('/profile/config.json'),
    fetch('/profile/data/latest.json').catch(() => null)
  ]);
  cachedConfig = await cfgRes.json();
  if (latestRes && latestRes.ok) {
    cachedLatest = await latestRes.json();
    dataBadge.textContent = `LIVE DATA (${cachedLatest.github?.date || 'verified'})`;
    provenanceSummary.textContent = `GitHub: ${cachedLatest.github?.status} · LeetCode: ${cachedLatest.leetcode?.status}`;
  } else {
    dataBadge.textContent = 'NO LIVE DATA (MANUAL/UNAVAILABLE)';
    dataBadge.classList.add('sample');
    provenanceSummary.textContent = 'Run npm run fetch to populate live data';
  }
  renderPreview();
}

init();
