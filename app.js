const STORAGE_KEY = "notes-app.notes";

const form = document.getElementById("note-form");
const titleInput = document.getElementById("note-title");
const bodyInput = document.getElementById("note-body");
const saveBtn = document.getElementById("save-btn");
const cancelBtn = document.getElementById("cancel-edit");
const searchInput = document.getElementById("search");
const notesEl = document.getElementById("notes");
const emptyEl = document.getElementById("empty-state");
const template = document.getElementById("note-template");

let notes = loadNotes();
let editingId = null;

function loadNotes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function formatDate(ts) {
  return new Date(ts).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = notes
    .filter(
      (n) =>
        !query ||
        n.title.toLowerCase().includes(query) ||
        n.body.toLowerCase().includes(query)
    )
    .sort((a, b) => b.pinned - a.pinned || b.updatedAt - a.updatedAt);

  notesEl.replaceChildren();
  for (const note of visible) {
    const node = template.content.firstElementChild.cloneNode(true);
    node.dataset.id = note.id;
    node.classList.toggle("pinned", note.pinned);
    node.querySelector(".note-title").textContent = note.title || "Untitled";
    node.querySelector(".note-body").textContent = note.body;
    node.querySelector(".note-date").textContent = formatDate(note.updatedAt);
    node.querySelector(".pin").title = note.pinned ? "Unpin" : "Pin";
    notesEl.appendChild(node);
  }

  emptyEl.hidden = notes.length > 0;
  if (notes.length > 0 && visible.length === 0) {
    emptyEl.hidden = false;
    emptyEl.textContent = "No notes match your search.";
  } else {
    emptyEl.textContent = "No notes yet. Write your first one above.";
  }
}

function resetForm() {
  editingId = null;
  form.reset();
  saveBtn.textContent = "Add note";
  cancelBtn.hidden = true;
}

function startEdit(id) {
  const note = notes.find((n) => n.id === id);
  if (!note) return;
  editingId = id;
  titleInput.value = note.title;
  bodyInput.value = note.body;
  saveBtn.textContent = "Save changes";
  cancelBtn.hidden = false;
  titleInput.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const body = bodyInput.value.trim();
  if (!title && !body) return;

  if (editingId) {
    const note = notes.find((n) => n.id === editingId);
    Object.assign(note, { title, body, updatedAt: Date.now() });
  } else {
    notes.push({
      id: crypto.randomUUID(),
      title,
      body,
      pinned: false,
      updatedAt: Date.now(),
    });
  }
  saveNotes();
  resetForm();
  render();
});

cancelBtn.addEventListener("click", resetForm);
searchInput.addEventListener("input", render);

notesEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = btn.closest(".note").dataset.id;

  if (btn.classList.contains("delete")) {
    if (!confirm("Delete this note?")) return;
    notes = notes.filter((n) => n.id !== id);
    if (editingId === id) resetForm();
  } else if (btn.classList.contains("pin")) {
    const note = notes.find((n) => n.id === id);
    note.pinned = !note.pinned;
  } else if (btn.classList.contains("edit")) {
    startEdit(id);
    return;
  }
  saveNotes();
  render();
});

// Keep multiple open tabs in sync
window.addEventListener("storage", (e) => {
  if (e.key === STORAGE_KEY) {
    notes = loadNotes();
    render();
  }
});

render();
