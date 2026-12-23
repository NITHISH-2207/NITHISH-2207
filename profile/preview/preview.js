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
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.appendChild(img);
  return a;
}

function linkRow(items) {
  const p = document.createElement('p');
  p.style.textAlign = 'center';
  p.style.margin = '0';
  p.style.fontSize = '13.5px';
  p.style.lineHeight = '1.6';
  items.forEach((item, idx) => {
    const a = document.createElement('a');
    a.href = item.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = item.label;
    a.style.color = 'var(--accent)';
    a.style.textDecoration = 'none';
    a.style.fontWeight = '600';
    p.appendChild(a);
    if (idx < items.length - 1) {
      p.appendChild(document.createTextNode(' · '));
    }
  });
  return p;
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

  full('projects', '06 Featured Projects');
  readmeBody.appendChild(
    linkRow(
      cachedConfig.projects
        .filter((p) => p.verified && p.url)
        .map((p) => ({ label: p.title, url: p.url }))
    )
  );

  full('platforms', '07 Platforms');
  const allPlatforms = [
    ...cachedConfig.platforms.coding.filter((x) => x.name && x.url),
    ...cachedConfig.platforms.daily.filter((x) => x.name && x.url)
  ];
  readmeBody.appendChild(linkRow(allPlatforms.map((p) => ({ label: p.name, url: p.url }))));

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
