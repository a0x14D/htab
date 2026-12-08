import { state } from "./state.js";
import { escapeHtml } from "./utils.js";
import { safeSetItem, safeGetItem } from "./storage.js";

const NOTES_PREFIX = "hacker_notes_";
const TODO_PREFIX = "hacker_todos_";

let scratchpadTab = "todos";

export function getScratchpadTab() {
  return scratchpadTab;
}

export function setScratchpadTab(tab) {
  scratchpadTab = tab === "notes" ? "notes" : "todos";
  const tabTodos = document.getElementById("tab-todos");
  const tabNotes = document.getElementById("tab-notes");
  const scratchpadTodos = document.getElementById("scratchpad-todos");
  const scratchpadNotes = document.getElementById("scratchpad-notes");

  if (tabTodos && tabNotes && scratchpadTodos && scratchpadNotes) {
    if (scratchpadTab === "todos") {
      tabTodos.classList.add("active");
      tabTodos.setAttribute("aria-selected", "true");
      tabNotes.classList.remove("active");
      tabNotes.setAttribute("aria-selected", "false");
      scratchpadTodos.style.display = "flex";
      scratchpadNotes.style.display = "none";
    } else {
      tabNotes.classList.add("active");
      tabNotes.setAttribute("aria-selected", "true");
      tabTodos.classList.remove("active");
      tabTodos.setAttribute("aria-selected", "false");
      scratchpadNotes.style.display = "flex";
      scratchpadTodos.style.display = "none";
      scratchpadNotes.focus();
    }
  }
}

export function getNotes(mode) {
  return safeGetItem(NOTES_PREFIX + mode, "");
}

export function saveNotes(mode, value) {
  safeSetItem(NOTES_PREFIX + mode, value);
}

export function getTodos(mode) {
  try {
    const parsed = JSON.parse(safeGetItem(TODO_PREFIX + mode) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && typeof item.text === "string")
      .map((item) => ({ text: item.text, done: Boolean(item.done) }));
  } catch (err) {
    console.warn("Corrupted todos for mode:", mode, err.message);
    return [];
  }
}

export function saveTodos(mode, todos) {
  safeSetItem(TODO_PREFIX + mode, JSON.stringify(todos));
}

export function addTodo(mode, text) {
  const cleaned = String(text).replace(/\s+/g, " ").trim();
  if (!cleaned) return null;
  const todos = getTodos(mode);
  todos.push({ text: cleaned, done: false });
  saveTodos(mode, todos);
  return todos;
}

export function setTodoDone(mode, index, done) {
  const todos = getTodos(mode);
  if (index < 0 || index >= todos.length) return;
  todos[index].done = Boolean(done);
  saveTodos(mode, todos);
}

export function removeTodo(mode, index) {
  const todos = getTodos(mode);
  if (index < 0 || index >= todos.length) return;
  todos.splice(index, 1);
  saveTodos(mode, todos);
}

export function clearDoneTodos(mode) {
  const todos = getTodos(mode).filter((todo) => !todo.done);
  saveTodos(mode, todos);
  return todos;
}

export function todoSummary(mode) {
  const todos = getTodos(mode);
  const done = todos.filter((todo) => todo.done).length;
  return { total: todos.length, done, open: todos.length - done };
}

export function findTodoIndex(mode, term) {
  const todos = getTodos(mode);
  const query = String(term || "")
    .trim()
    .toLowerCase();
  if (!query) return -1;

  if (/^\d+$/.test(query)) {
    const index = Number(query) - 1;
    return index >= 0 && index < todos.length ? index : -1;
  }

  const exact = todos.findIndex((todo) => todo.text.toLowerCase() === query);
  if (exact !== -1) return exact;

  const partial = todos.findIndex((todo) =>
    todo.text.toLowerCase().includes(query),
  );
  if (partial !== -1) return partial;

  return -1;
}

export function updateTodoBadge() {
  const badge = document.getElementById("todo-count-badge");
  if (!badge) return;
  const summary = todoSummary(state.currentMode);
  if (summary.open > 0) {
    badge.textContent = String(summary.open);
    badge.style.display = "inline-block";
  } else {
    badge.style.display = "none";
  }
}

export function renderTodos() {
  const todoList = document.getElementById("todo-list");
  const todoProgress = document.getElementById("todo-progress");
  const todoEmpty = document.getElementById("todo-empty");
  if (!todoList) return;

  const todos = getTodos(state.currentMode);
  const summary = todoSummary(state.currentMode);

  if (todoProgress) {
    if (summary.total > 0) {
      const pct = Math.round((summary.done / summary.total) * 100);
      todoProgress.textContent = `${summary.done}/${summary.total} done (${pct}%)`;
    } else {
      todoProgress.textContent = "no tasks";
    }
  }

  if (todoEmpty) {
    todoEmpty.style.display = todos.length === 0 ? "block" : "none";
  }

  todoList.innerHTML = todos
    .map(
      (todo, index) => `
    <div class="todo-row ${todo.done ? "done" : ""}" data-index="${index}">
      <input type="checkbox" class="todo-checkbox todo-check" ${todo.done ? "checked" : ""} aria-checked="${todo.done ? "true" : "false"}" />
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <button class="todo-delete todo-del" title="Delete task">×</button>
    </div>
  `,
    )
    .join("");

  updateTodoBadge();
}

export function toggleScratchpad(force) {
  const scratchpad = document.getElementById("scratchpad");
  if (!scratchpad) return;
  const shouldOpen = typeof force === "boolean" ? force : scratchpad.classList.contains("hidden");
  if (shouldOpen) {
    scratchpad.classList.remove("hidden");
    scratchpad.classList.add("open");
    const scratchpadNotes = document.getElementById("scratchpad-notes");
    const todoInput = document.getElementById("todo-input");
    if (scratchpadTab === "notes" && scratchpadNotes) {
      scratchpadNotes.value = getNotes(state.currentMode);
      scratchpadNotes.focus();
    } else if (todoInput) {
      renderTodos();
      todoInput.focus();
    }
  } else {
    scratchpad.classList.add("hidden");
    scratchpad.classList.remove("open");
  }
}
