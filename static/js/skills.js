/* Habilidades: pinta los grupos de skills.json. Las que tienen tecnologías dentro se despliegan. */
import { el, link, loadJson } from './dom.js';

const ICONS = new URL('../../assets/icons/', import.meta.url);
const container = document.querySelector('[data-skills]');

loadJson(new URL('../data/skills.json', import.meta.url))
    .then(({ groups }) => container.replaceChildren(...groups.map(buildGroup)))
    .catch((error) => {
        console.error(error);
        container.replaceChildren(el('p', 'notice', 'No se pudieron cargar las habilidades. Inténtalo de nuevo más tarde.'));
    });

function buildGroup({ name, skills }) {
    return el('section', 'skill-group',
        el('h2', '', name),
        el('ul', 'skill-list', ...skills.map((skill) => el('li', '', buildSkill(skill)))));
}

function buildSkill({ name, icon, items = [] }) {
    if (items.length === 0) {
        return el('span', 'skill-name', buildIcon(icon), name);
    }
    return el('details', '',
        el('summary', 'skill-name', buildIcon(icon), name, el('span', 'skill-sign')),
        el('div', 'skill-tools', ...items.map(buildTool)));
}

function buildTool({ name, icon, link: url, color }) {
    const tool = link(url, buildIcon(icon), name);
    if (color) {
        tool.style.setProperty('--tool-color', color);
    }
    return tool;
}

function buildIcon(name) {
    if (!name) {
        return null;
    }
    const icon = el('span', 'skill-icon');
    icon.style.setProperty('--icon', `url("${new URL(`${name}.svg`, ICONS)}")`);
    return icon;
}
