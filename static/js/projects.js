/* Recorrido en 42: agrupa projects.json por nivel. */
import { el, link, loadJson, row } from './dom.js';

const container = document.querySelector('[data-cursus]');

loadJson(new URL('../data/projects.json', import.meta.url))
    .then((projects) => container.replaceChildren(...groupByLevel(projects).map(buildLevel)))
    .catch((error) => {
        console.error(error);
        container.replaceChildren(el('p', 'notice', 'No se pudieron cargar los proyectos. Inténtalo de nuevo más tarde.'));
    });

function groupByLevel(projects) {
    const levels = new Map();
    projects.forEach((project) => {
        levels.set(project.rank, [...(levels.get(project.rank) ?? []), project]);
    });
    return [...levels].sort(([a], [b]) => a - b);
}

function buildLevel([rank, projects]) {
    return el('section', 'level',
        el('h2', '', `Nivel ${rank}`),
        el('ul', 'rows', ...projects.map(buildProject)));
}

function buildProject({ label, url, score, status, subprojects }) {
    const parts = subprojects && el('span', 'row-parts', ...subprojects.map((part) => link(part.url, part.label)));
    const node = row({ name: label, url, detail: parts || (status !== 'Completed' && status), end: score ?? '—' });
    const end = node.querySelector('.row-end');

    end.classList.toggle('is-bonus', score > 100);
    end.prepend(el('span', 'visually-hidden', score == null ? 'Sin nota indicada ' : 'Nota: '));
    return node;
}
