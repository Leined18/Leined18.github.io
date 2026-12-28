/* Actividad pública de un usuario, leída de la API de GitHub. */
import { el, loadJson, row } from './dom.js';

const API = 'https://api.github.com/users/';
const MAX_LANGUAGES = 6;
const MAX_RECENT = 5;

const form = document.querySelector('[data-stats-form]');
const results = document.querySelector('[data-stats]');
const message = document.querySelector('[data-stats-message]');
const streak = document.querySelector('[data-stats-streak]');

form.addEventListener('submit', (event) => {
    event.preventDefault();
    showUser(form.elements.username.value.trim());
});

document.querySelectorAll('.stats-external img').forEach((image) => {
    image.addEventListener('error', () => { image.hidden = true; });
    image.addEventListener('load', () => { image.hidden = false; });
});

showUser(form.elements.username.value.trim());

async function showUser(username) {
    if (!username) {
        return;
    }
    const button = form.querySelector('button');
    const user = encodeURIComponent(username);

    button.setAttribute('aria-busy', 'true');
    button.disabled = true;
    message.hidden = false;
    message.textContent = 'Consultando GitHub…';
    streak.src = streakUrl(user);

    try {
        const [profile, repos] = await Promise.all([
            loadJson(API + user),
            loadJson(`${API}${user}/repos?per_page=100&sort=pushed`)
        ]);
        render(profile, repos.filter((repo) => !repo.fork));
        results.hidden = false;
        message.hidden = true;
    } catch (error) {
        console.error(error);
        results.hidden = true;
        message.textContent = errorText(error.status);
    } finally {
        button.removeAttribute('aria-busy');
        button.disabled = false;
    }
}

function errorText(status) {
    if (status === 404) {
        return 'Ese usuario no existe en GitHub. Revisa el nombre.';
    }
    if (status === 403 || status === 429) {
        return 'GitHub ha limitado las consultas desde tu conexión. Prueba dentro de una hora.';
    }
    return 'GitHub no responde ahora mismo. Inténtalo más tarde.';
}

function streakUrl(user) {
    const colors = 'hide_border=true&background=1D1838&ring=B79AF0&fire=FFC27A&currStreakNum=F6F2FF&sideNums=F6F2FF'
        + '&currStreakLabel=F6F2FF&sideLabels=C9BFE8&dates=C9BFE8&stroke=463B7D';
    return `https://streak-stats.demolab.com?user=${user}&locale=es&${colors}`;
}

function render(profile, repos) {
    const stars = repos.reduce((total, repo) => total + repo.stargazers_count, 0);

    results.querySelector('[data-figures]').replaceChildren(
        figure('Repositorios públicos', profile.public_repos),
        figure('Estrellas', stars),
        figure('Seguidores', profile.followers));
    results.querySelector('[data-languages]').replaceChildren(...languages(repos).map(languageBar));
    results.querySelector('[data-recent]').replaceChildren(...repos.slice(0, MAX_RECENT).map(recentRepo));
}

function figure(label, value) {
    return el('div', '', el('dt', '', label), el('dd', '', String(value)));
}

function languages(repos) {
    const totals = new Map();
    repos.filter((repo) => repo.language).forEach(({ language }) => {
        totals.set(language, (totals.get(language) ?? 0) + 1);
    });
    return [...totals].sort((a, b) => b[1] - a[1]).slice(0, MAX_LANGUAGES);
}

function languageBar([name, count], index, all) {
    const bar = el('span', 'language-bar', el('i'));
    bar.style.setProperty('--share', `${(count / all[0][1]) * 100}%`);
    return el('li', 'language', el('span', '', name), el('span', '', String(count)), bar);
}

function recentRepo({ name, html_url: url, language, pushed_at: pushedAt }) {
    const date = new Date(pushedAt).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
    return row({ name, url, detail: [language, date].filter(Boolean).join(', ') });
}
