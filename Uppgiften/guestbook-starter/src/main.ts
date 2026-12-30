// Write your TypeScript code here.

// ==================== Types & Interfaces ====================


interface GuestbookEntry {
    id : string;
    name : string; 
    message : string;
    createdAt: string;
}

// ==================== Data ====================

const STORAGE_KEY = "guestbookEntries";
const entries: GuestbookEntry[] = loadEntries();




// ==================== DOM Elements ====================

const guestbookForm = document.querySelector<HTMLFormElement>("#guestbook-form");
const nameInput = document.querySelector<HTMLInputElement>("#name");
const messageInput = document.querySelector<HTMLTextAreaElement>("#message");

const formError = document.querySelector<HTMLParagraphElement>("#form-error");

const entryList = document.querySelector<HTMLUListElement>("#entry-list");

const entryCount = document.querySelector<HTMLSpanElement>("#entry-count");
const emptyState = document.querySelector<HTMLParagraphElement>("#empty-state")

// Guard Clause 
if (!guestbookForm || !nameInput || !messageInput || !formError || !entryList || !entryCount || !emptyState) {
    throw new Error("Guestbook form not found");
}

// ==================== Entry Functions ====================

function createEntry(name: string, message: string): GuestbookEntry {
    return {
        id : crypto.randomUUID(),
        name,
        message,
        createdAt: new Date().toISOString(),
    };
}

function deleteEntry( id : string): void{
    const index = entries.findIndex((entry) => entry.id === id);
    if(index === -1){
        return;
    }

    entries.splice(index, 1);
    saveEntries();

}

// ==================== Validation ====================

function validateEntry(name: string, message: string): string | null{
    if(name === ""){
        return "Name is required.";
    }
    if(message === ""){
        return "Message is required.";
    }

    return null;
}

// ==================== Render Functions ====================
function createEntryElement(entry: GuestbookEntry, list: HTMLUListElement): HTMLLIElement {
    const li = document.createElement("li");
    li.classList.add("entry");
    const header = document.createElement("div");
    header.classList.add("entry-header");
    const info = document.createElement("div");

    const author = document.createElement("h3");
    author.classList.add("entry-author");
    author.textContent = entry.name;

    const date = document.createElement("time");
    date.classList.add("entry-date");
    date.dateTime = entry.createdAt;

    date.textContent = new Date(entry.createdAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });


    const deleteButton = document.createElement("button");
    deleteButton.classList.add("button", "button-danger");
    deleteButton.textContent = "Delete";
    deleteButton.type = "button";

    deleteButton.addEventListener("click", () => {
        deleteEntry(entry.id);
        renderEntries(list);
    });

    const message = document.createElement("p");
    message.classList.add("entry-message");
    message.textContent = entry.message;

    li.append(header, message);
    header.append(info, deleteButton);
    info.append(author, date);

    return li;
}


function renderEntries(list: HTMLUListElement): void {
    list.replaceChildren();
    entries.forEach(entry => {
        const entryElement = createEntryElement(entry , list);
        list.append(entryElement)
    });
    updateEntryCount();
    updateEmptyState();
}

function updateEntryCount(): void{
    if(!entryCount){
        return;
    }
    entryCount.textContent = String(entries.length)
}

function updateEmptyState(): void{
    if (!emptyState){
        return;
    }
    emptyState.hidden = entries.length > 0;
}

// ==================== Local Storage ====================

function saveEntries():void{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

function loadEntries(): GuestbookEntry[]{
    const savedData = localStorage.getItem(STORAGE_KEY);
    if(savedData === null){
        return [];
    }
    return JSON.parse(savedData);
}
// ==================== Event Listeners ====================


guestbookForm.addEventListener("submit", (event)=>{
    event.preventDefault();

    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    const error = validateEntry(name, message);

    if (error) {
        formError.textContent = error;
        return;
    }

    
    formError.textContent = "";

    const newEntry = createEntry(name , message);
    

    entries.push(newEntry);
    saveEntries();

    renderEntries(entryList);
    guestbookForm.reset();


})

// ==================== Initialization ====================

renderEntries(entryList);