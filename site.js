const page = document.documentElement;
const theme = document.querySelector('#theme');

function syncTheme() {
  const dark = page.dataset.theme === 'dark';
  theme.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
  theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}
syncTheme();
theme.parentElement.hidden = false;
theme.addEventListener('click', () => {
  page.dataset.theme = page.dataset.theme === 'dark' ? 'light' : 'dark';
  syncTheme();
  try { localStorage.setItem('yc-theme', page.dataset.theme); } catch {}
});

const plot = document.querySelector('.plot img');
const caption = document.querySelector('figcaption span');
const plates = [
  ['trefoil', 'Trefoil knot', plot.alt],
  ['lorenz', 'Lorenz attractor', 'A trajectory tracing the two lobes of the Lorenz attractor'],
  ['sinc', 'Sinc surface', 'A wireframe surface with concentric ripples around a central peak']
];
let index = 0;
document.querySelectorAll('figcaption button').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', () => {
    const delta = button.classList.contains('next') ? 1 : -1;
    index = (index + delta + plates.length) % plates.length;
    const [file, label, description] = plates[index];
    plot.alt = description;
    plot.src = 'assets/' + file + '.webp';
    caption.replaceChildren('Fig. 0' + (index + 1), document.createElement('i'), label);
  });
});

const filters = document.querySelector('.filters');
const projects = [...document.querySelectorAll('#projects article[data-topic]')];
filters.hidden = false;
filters.addEventListener('click', event => {
  const selected = event.target.closest('button');
  if (!selected) return;
  const choice = selected.dataset.filter;
  for (const button of filters.children) button.setAttribute('aria-pressed', button === selected);
  for (const project of projects) {
    project.hidden = choice !== 'all' && project.dataset.topic !== choice;
  }
  const count = projects.filter(project => !project.hidden).length;
  document.querySelector('#results').textContent = count + (count === 1 ? ' project' : ' projects');
});

const items = [...document.querySelectorAll('nav a')];
const sections = items.map(item => document.querySelector(item.hash));
function updateNav() {
  const atEnd = window.innerHeight + scrollY >= page.scrollHeight - 2;
  const threshold = Math.min(180, window.innerHeight * .35);
  let current = sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
  // A short section near the bottom may not scroll all the way to the header.
  if (atEnd) {
    const target = items.findIndex(item => item.hash === location.hash);
    current = target >= 0 && sections[target].getBoundingClientRect().top >= 0 ? target : items.length - 1;
  }
  items.forEach((item, i) => {
    if (i === Math.max(0, current)) item.setAttribute('aria-current', 'location');
    else item.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNav, {passive:true});
window.addEventListener('hashchange', updateNav);
new ResizeObserver(updateNav).observe(document.body);
