const root = document.documentElement;
const btnLight = document.getElementById('btnLight');
const btnDark = document.getElementById('btnDark');
const btnDesktop = document.getElementById('btnDesktop');
const btnMobile = document.getElementById('btnMobile');
const readmeBody = document.getElementById('readmeBody');
const dataBadge = document.getElementById('dataBadge');
const provenanceSummary = document.getElementById('provenanceSummary');

let currentTheme = 'light';
let currentViewport = 'desktop';
let cachedConfig = null;
let cachedLatest = null;

function cardSrc(name, forceDark = false) {
  const mobileSuffix = currentViewport === 'mobile' ? '-mobile' : '';
  const theme = forceDark ? 'dark' : currentTheme;
  return `/profile/cards/${name}${mobileSuffix}-${theme}.svg`;
}

function imgNode(name, alt, href = null, forceDark = false) {
  const img = document.createElement('img');
  img.src = cardSrc(name, forceDark);
  img.alt = alt;
  img.style.width = '100%';
  img.style.height = 'auto';
  img.style.display = 'block';
  if (!href) return img;
  const a = document.createElement('a');
  a.href = href;
  a.style.textDecoration = 'none';
  a.appendChild(img);
  return a;
}

function renderPreview() {
  if (!cachedConfig) return;
  readmeBody.innerHTML = '';

  const full = (name, alt, href = null, forceDark = false) => {
    const div = document.createElement('div');
    div.className = 'row-full';
    div.appendChild(imgNode(name, alt, href, forceDark));
    readmeBody.appendChild(div);
  };

  full('header', cachedConfig.profile.displayName);
  full('about', '01 About Me');
  full('tech-stack', '02 Technical Skills');
  full('github-stats', '03 GitHub Statistics and Most Used Languages');
  full('contributions', '04 Contribution Activity and Streak');
  full('leetcode-stats', '05 LeetCode Activity, Heatmap and Badges', 'https://leetcode.com/u/NITHISH__SELVARAJ/', true);

  // 06 Featured Projects (section title directly above clickable project cards, no gap)
  const projGroup = document.createElement('div');
  projGroup.className = 'section-group';
  projGroup.appendChild(imgNode('section-projects', '06 Featured Projects'));
  const projGrid = document.createElement('div');
  projGrid.className = 'row-split';
  for (const p of cachedConfig.projects) {
    projGrid.appendChild(imgNode(`project-${p.id}`, `${p.title} — ${p.subtitle}`, p.verified ? p.url : null));
  }
  projGroup.appendChild(projGrid);
  readmeBody.appendChild(projGroup);

  // 07 Platforms (section title directly above clickable platform cards, no gap)
  const platGroup = document.createElement('div');
  platGroup.className = 'section-group';
  platGroup.appendChild(imgNode('section-platforms', '07 Platforms'));
  const codingRow = document.createElement('div');
  codingRow.className = 'row-platforms-5';
  for (const p of cachedConfig.platforms.coding.filter((x) => x.name && x.url)) {
    codingRow.appendChild(imgNode(`platform-${p.id}`, p.name, p.url));
  }
  platGroup.appendChild(codingRow);

  const dailyRow = document.createElement('div');
  dailyRow.className = 'row-platforms-auto';
  for (const p of cachedConfig.platforms.daily.filter((x) => x.name && x.url)) {
    dailyRow.appendChild(imgNode(`platform-${p.id}`, p.name, p.url));
  }
  platGroup.appendChild(dailyRow);
  readmeBody.appendChild(platGroup);

  const portfolioUrl = cachedConfig.platforms.coding.find((x) => x.id === 'portfolio')?.url || 'https://nithishsportfolio.vercel.app';
  full('footer', 'Terminal Footer', portfolioUrl, true);
}

function setTheme(theme) {
  currentTheme = theme;
  root.setAttribute('data-theme', theme);
  btnLight.classList.toggle('active', theme === 'light');
  btnDark.classList.toggle('active', theme === 'dark');
  renderPreview();
}

function setViewport(vp) {
  currentViewport = vp;
  root.setAttribute('data-viewport', vp);
  btnDesktop.classList.toggle('active', vp === 'desktop');
  btnMobile.classList.toggle('active', vp === 'mobile');
  renderPreview();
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
    dataBadge.textContent = 'MANUAL / UNAVAILABLE';
    provenanceSummary.textContent = 'Run npm run fetch to populate live data';
  }
  renderPreview();
}

init();
