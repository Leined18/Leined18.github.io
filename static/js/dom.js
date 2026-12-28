/* Utilidades compartidas por los módulos que pintan datos. */

export function el(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) {
        node.className = className;
    }
    node.append(...children.filter((child) => child || child === 0));
    return node;
}

export function link(url, ...children) {
    const node = el('a', '', ...children);
    node.href = url;
    node.target = '_blank';
    node.rel = 'noopener noreferrer';
    return node;
}

export async function loadJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        const error = new Error(`No se pudo cargar ${url}: ${response.status}`);
        error.status = response.status;
        throw error;
    }
    return response.json();
}

/** Fila de lista: nombre (con enlace si hay url), detalle y remate a la derecha. */
export function row({ name, url, detail, end = url ? '↗' : '', tag = 'li' }) {
    const ending = el('span', 'row-end', end);
    if (end === '↗') {
        ending.setAttribute('aria-hidden', 'true');
    }
    return el(tag, 'row',
        el('span', 'row-name', url ? link(url, name) : name),
        el('span', 'row-detail', detail),
        ending);
}
