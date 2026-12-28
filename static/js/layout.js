/* Inserta la cabecera y el pie comunes en cada página. */

const REMOTE_BASE = 'https://raw.githubusercontent.com/Leined18/Leined18.github.io/main/';
const SITE_ROOT = new URL('../../', import.meta.url);

document.querySelectorAll('[data-partial]').forEach(async (placeholder) => {
    const url = new URL(placeholder.dataset.partial, document.baseURI);
    try {
        placeholder.innerHTML = await fetchPartial(url);
        resolveLinks(placeholder, url);
        bindMenu(placeholder);
    } catch (error) {
        console.error(error);
    }
});

/** Si el parcial local falla (por ejemplo, al abrir el archivo sin servidor), usa la copia de GitHub. */
async function fetchPartial(url) {
    const remote = new URL(url.href.slice(SITE_ROOT.href.length), REMOTE_BASE);
    const response = await fetch(url).catch(() => null);
    const valid = response?.ok ? response : await fetch(remote);
    if (!valid.ok) {
        throw new Error(`No se pudo cargar el parcial ${url}`);
    }
    return valid.text();
}

/** Los enlaces del parcial son relativos a su carpeta, no a la página que lo incluye. */
function resolveLinks(scope, base) {
    scope.querySelectorAll('a[href]').forEach((anchor) => {
        const url = new URL(anchor.getAttribute('href'), base);
        anchor.href = url;
        if (url.origin === location.origin && normalize(url.pathname) === normalize(location.pathname)) {
            anchor.setAttribute('aria-current', 'page');
        }
    });
}

function normalize(pathname) {
    return pathname.replace(/index\.html$/, '');
}

function bindMenu(scope) {
    const button = scope.querySelector('.site-menu');
    if (!button) {
        return;
    }
    const setOpen = (open) => button.setAttribute('aria-expanded', String(open));

    button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
    scope.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            setOpen(false);
            button.focus();
        }
    });
}
