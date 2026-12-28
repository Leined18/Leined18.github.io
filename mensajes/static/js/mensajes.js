import { el, loadJson } from "../../../static/js/dom.js";

const DATA_URL = new URL("../../data/mensajes.json", import.meta.url);

const grid = document.querySelector("#message-grid");
const searchInput = document.querySelector("#message-search");
const count = document.querySelector("#messages-count");
const emptyState = document.querySelector("#messages-empty");
const errorState = document.querySelector("#messages-error");

let messages = [];

function isValidMessage(message) {
    return message
        && typeof message.id === "string"
        && typeof message.name === "string"
        && typeof message.kind === "string"
        && ["persona", "personaje"].includes(message.kind)
        && typeof message.theme === "string"
        && typeof message.text === "string";
}

function validateData(data) {
    if (!data || !Array.isArray(data.messages) || !data.messages.every(isValidMessage)) {
        throw new Error("El formato de mensajes.json no es válido.");
    }

    const ids = data.messages.map(message => message.id);
    if (new Set(ids).size !== ids.length) {
        throw new Error("Hay identificadores duplicados en mensajes.json.");
    }

    return data.messages;
}

function createMessage(message) {
    return el("article", "message",
        el("div", "",
            el("h2", "", message.name),
            el("p", "", message.theme)),
        el("blockquote", "", message.text));
}

function renderMessages() {
    const query = searchInput.value.trim().toLocaleLowerCase("es");
    const filteredMessages = messages.filter(message => {
        const searchableText = `${message.name} ${message.kind} ${message.theme} ${message.text}`
            .toLocaleLowerCase("es");
        return searchableText.includes(query);
    });

    grid.replaceChildren(...filteredMessages.map(createMessage));
    count.textContent = query
        ? `${filteredMessages.length} de ${messages.length} mensajes`
        : `${messages.length} mensajes`;
    emptyState.hidden = filteredMessages.length > 0;
    grid.hidden = filteredMessages.length === 0;
    grid.setAttribute("aria-busy", "false");
}

async function loadMessages() {
    messages = validateData(await loadJson(DATA_URL));
    renderMessages();
}

searchInput.addEventListener("input", renderMessages);

loadMessages().catch(error => {
    console.error("Messages module error:", error);
    grid.hidden = true;
    grid.setAttribute("aria-busy", "false");
    count.textContent = "Mensajes no disponibles";
    errorState.hidden = false;
});
