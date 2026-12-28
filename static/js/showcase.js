/*
 * Proyecto destacado con módulos desplegables.
 * Lee los módulos del JSON indicado en data-showcase, los coloca en el arco y, al abrir,
 * lleva cada pieza desde el arco hasta su sitio en la lista.
 */

const FLIGHT = { duration: 720, stagger: 55, easing: 'cubic-bezier(0.22, 0.9, 0.28, 1)' };
const LOCK_ICON = 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.querySelectorAll('[data-showcase]').forEach(initShowcase);

async function initShowcase(root) {
    const toggle = root.querySelector('[data-showcase-toggle]');
    const panel = root.querySelector('[data-showcase-panel]');

    try {
        const project = await loadProject(root.dataset.showcase);
        const slots = renderPanel(root.querySelector('[data-showcase-content]'), project);
        const pieces = renderPieces(root.querySelector('[data-showcase-pieces]'), project.families);

        bindToggle({ root, toggle, panel, pieces, slots });
        toggle.hidden = false;
    } catch (error) {
        console.error(error);
        root.querySelector('[data-showcase-error]').hidden = false;
    }
}

async function loadProject(source) {
    const response = await fetch(new URL(source, document.baseURI));
    if (!response.ok) {
        throw new Error(`No se pudieron cargar los módulos: ${response.status}`);
    }
    return response.json();
}

/* ---------- Render ---------- */

function el(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) {
        node.className = className;
    }
    node.append(...children.filter(Boolean));
    return node;
}

function icon(path) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const stroke = document.createElementNS(ns, 'path');
    stroke.setAttribute('d', path);
    svg.append(stroke);
    return svg;
}

function externalLink(url, text, context) {
    const arrow = el('span', '', '↗');
    arrow.setAttribute('aria-hidden', 'true');
    const link = el('a', 'showcase-link', text, el('span', 'visually-hidden', ` ${context}`), arrow);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
}

/** Título con un candado si su código es privado. El significado del candado se explica una vez, al pie. */
function title(tag, name, repo) {
    const lock = !repo.public
        && el('span', 'showcase-lock', icon(LOCK_ICON), el('span', 'visually-hidden', ' (código privado)'));
    return el(tag, '', el('span', 'showcase-name', name), lock);
}

function codeLink(repo, name) {
    return repo.public && externalLink(repo.url, 'Ver código', `de ${name}`);
}

/** Pinta el panel y devuelve los huecos donde aterriza cada pieza, en el mismo orden que renderPieces. */
function renderPanel(container, project) {
    const slots = [];

    const families = project.families.map((family) => {
        const modules = family.modules.map((module) => {
            const slot = el('span', 'showcase-tile', icon(module.icon));
            slots.push(slot);
            return el('li', 'showcase-module',
                slot,
                el('div', '',
                    title('h4', module.name, module.repo),
                    el('p', '', module.description),
                    codeLink(module.repo, module.name)));
        });

        const section = el('section', 'showcase-family',
            el('header', '',
                title('h3', family.name, family.repo),
                el('p', '', family.description)),
            el('ul', '', ...modules),
            el('footer', '',
                externalLink(family.url, 'Abrir en la web', family.name),
                codeLink(family.repo, family.name),
                family.note && el('p', '', family.note)));
        section.dataset.family = family.id;
        return section;
    });

    const platform = el('section', 'showcase-platform',
        el('header', '',
            el('h3', '', 'La base que comparten'),
            codeLink(project.repo, 'VitaTools')),
        el('ul', '', ...project.platform.map((part) => el('li', '',
            title('h4', part.name, part.repo),
            el('p', '', part.description),
            codeLink(part.repo, part.name)))),
        hasPrivateCode(project)
            && el('p', 'showcase-legend', icon(LOCK_ICON), 'Código privado por ahora.'));

    container.replaceChildren(...families, platform);
    return slots;
}

function hasPrivateCode({ families, platform }) {
    return [...families, ...families.flatMap((family) => family.modules), ...platform]
        .some(({ repo }) => !repo.public);
}

/** Reparte una pieza por módulo a lo largo del arco (semielipse del SVG: centro 50 % / 90 %). */
function renderPieces(container, families) {
    const modules = families.flatMap((family) =>
        family.modules.map((module) => ({ icon: module.icon, family: family.id })));

    const anchors = modules.map((module, index) => {
        const angle = Math.PI * (1 - (index + 0.5) / modules.length);
        const piece = el('span', 'showcase-piece', el('span', 'showcase-tile', icon(module.icon)));
        const anchor = el('span', 'showcase-anchor', piece);
        anchor.dataset.family = module.family;
        anchor.style.setProperty('--x', `${50 + 40 * Math.cos(angle)}%`);
        anchor.style.setProperty('--y', `${90 - 76 * Math.sin(angle)}%`);
        anchor.style.setProperty('--i', index);
        return anchor;
    });

    container.replaceChildren(...anchors);
    return anchors.map((anchor) => anchor.firstElementChild);
}

/* ---------- Interacción ---------- */

function bindToggle({ root, toggle, panel, pieces, slots }) {
    const label = toggle.querySelector('[data-showcase-label]');
    const closedLabel = label.textContent;
    let flights = [];

    toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        const settled = root.dataset.state === 'open';

        toggle.setAttribute('aria-expanded', String(open));
        label.textContent = open ? toggle.dataset.labelOpen : closedLabel;
        panel.inert = !open;
        root.classList.toggle('is-open', open);

        if (reducedMotion.matches) {
            flights.forEach((flight) => flight.cancel());
            flights = [];
            root.dataset.state = open ? 'open' : 'closed';
            return;
        }

        const current = flyPieces({ pieces, slots, open, settled, previous: flights });
        flights = current;
        root.dataset.state = 'moving';

        Promise.all(current.map((flight) => flight.finished))
            .then(() => {
                root.dataset.state = open ? 'open' : 'closed';
                current.forEach((flight) => flight.cancel());
            })
            .catch(() => { /* Otro clic interrumpió el vuelo: manda el nuevo. */ });

        if (open) {
            revealPanel(toggle);
        }
    });
}

/** Anima cada pieza desde donde esté ahora (también a mitad de vuelo) hasta su destino. */
function flyPieces({ pieces, slots, open, settled, previous }) {
    const moves = pieces.map((piece, index) => {
        const slotTransform = transformTo(piece.parentElement, slots[index]);
        return {
            piece,
            from: settled ? slotTransform : getComputedStyle(piece).transform,
            to: open ? slotTransform : 'none'
        };
    });

    previous.forEach((flight) => flight.cancel());

    return moves.map(({ piece, from, to }, index) => piece.animate(
        [{ transform: from }, { transform: to }],
        { duration: FLIGHT.duration, delay: index * FLIGHT.stagger, easing: FLIGHT.easing, fill: 'both' }
    ));
}

function transformTo(origin, target) {
    const a = origin.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const x = b.left + b.width / 2 - (a.left + a.width / 2);
    const y = b.top + b.height / 2 - (a.top + a.height / 2);
    return `translate(${x}px, ${y}px) scale(${b.width / a.width})`;
}

/** Si el panel nace fuera de la pantalla, acerca el botón al centro para que se vea la llegada. */
function revealPanel(toggle) {
    if (toggle.getBoundingClientRect().bottom > window.innerHeight * 0.55) {
        toggle.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}
