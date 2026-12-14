import '@fontsource-variable/outfit';
import './styles.css';
import { theme, applyTheme } from './theme.js';
import { mountHome } from './ui/home.js';
import { mountMenu } from './ui/menu.js';
import { openPanel } from './ui/panel.js';
import { leadForm } from './ui/lead.js';

applyTheme(theme, document.documentElement);
document.querySelectorAll('[data-logo]').forEach((n) => { n.textContent = theme.logoText; });
document.querySelectorAll('[data-strip]').forEach((n) => { n.textContent = theme.hero.strip; });
document.querySelectorAll('[data-tagline]').forEach((n) => { n.textContent = theme.tagline; });
mountHome(document.getElementById('home'), theme);
mountMenu(document.getElementById('menu-button'), document.querySelector('.nav .links'));
document.getElementById('pickup-button').addEventListener('click', () => openPanel('Book a pickup', leadForm('pickup')));
