import '@fontsource-variable/outfit';
import './styles.css';
import { theme, applyTheme } from './theme.js';
import { renderPage, reveal, PAGES } from './pages.js';
import { mountHeader, mountFooter } from './ui/layout.js';

const page = PAGES.includes(document.body.dataset.page) ? document.body.dataset.page : 'home';
const root = document.getElementById('page');
applyTheme(theme, document.documentElement);
const label = theme.nav.find((n) => n.page === page)?.label;
if (page !== 'home' && label) document.title = `${label} · ${theme.name}`;
document.querySelectorAll('[data-strip]').forEach((n) => { n.textContent = theme.hero.strip; });
document.querySelectorAll('[data-tagline]').forEach((n) => { n.textContent = theme.tagline; });
mountHeader(document.getElementById('site-header'), theme, page);
renderPage(page, root, theme);
mountFooter(document.getElementById('site-footer'), theme);
reveal(root);
// The page is built after load, so a link such as services.html#service-air has to be honoured by hand.
if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' });
