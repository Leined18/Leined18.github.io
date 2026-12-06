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

function createMessageCard(message) {
    const card = document.createElement("article");
    card.className = "message-card";
    card.dataset.messageId = message.id;

    const header = document.createElement("div");
    header.className = "message-card-header";

    const name = document.createElement("h3");
    name.textContent = message.name;

    const kind = document.createElement("span");
    kind.className = "message-kind";
    kind.textContent = message.kind === "persona" ? "Persona" : "Personaje";

    header.append(name, kind);

    const theme = document.createElement("p");
    theme.className = "message-theme";
    theme.textContent = message.theme;

    const text = document.createElement("blockquote");
    text.textContent = `“${message.text}”`;

    const footer = document.createElement("div");
    footer.className = "message-card-footer";

    const mark = document.createElement("span");
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "✦";

    const attribution = document.createElement("span");
    attribution.textContent = "Reflexión original";

    footer.append(mark, attribution);
    card.append(header, theme, text, footer);

    return card;
}

function renderMessages() {
    const query = searchInput.value.trim().toLocaleLowerCase("es");
    const filteredMessages = messages.filter(message => {
        const searchableText = `${message.name} ${message.kind} ${message.theme} ${message.text}`
            .toLocaleLowerCase("es");
        return searchableText.includes(query);
    });

    grid.replaceChildren(...filteredMessages.map(createMessageCard));
    count.textContent = query
        ? `${filteredMessages.length} de ${messages.length} mensajes`
        : `${messages.length} mensajes`;
    emptyState.hidden = filteredMessages.length > 0;
    grid.hidden = filteredMessages.length === 0;
    grid.setAttribute("aria-busy", "false");
}

async function loadMessages() {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
        throw new Error(`No se pudieron cargar los mensajes: ${response.status}`);
    }

    const data = await response.json();
    messages = validateData(data);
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
