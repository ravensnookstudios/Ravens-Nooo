(() => {
  "use strict";
  const STORAGE_KEY = "ravensNook.calendar.events.v1";
  const TASK_STORAGE_KEY = "ravensNook.calendar.tasks.v1";
  const grid = document.getElementById("calendar-grid");
  const monthLabel = document.getElementById("month-label");
  const agendaDate = document.getElementById("agenda-date");
  const agendaList = document.getElementById("agenda-list");
  const eventCount = document.getElementById("event-count");
  const timeFormatSelect = document.getElementById("time-format");
  const dialog = document.getElementById("event-dialog");
  const form = document.getElementById("event-form");
  const fields = {
    id: document.getElementById("event-id"), title: document.getElementById("event-title"),
    date: document.getElementById("event-date"), category: document.getElementById("event-category"),
    allDay: document.getElementById("event-all-day"), time: document.getElementById("event-time"),
    notes: document.getElementById("event-notes")
  };
  const taskDialog = document.getElementById("task-dialog");
  const taskForm = document.getElementById("task-form");
  const taskFields = {
    id: document.getElementById("task-id"), title: document.getElementById("task-title"),
    dueDate: document.getElementById("task-due-date"), priority: document.getElementById("task-priority"),
    category: document.getElementById("task-category"), repeat: document.getElementById("task-repeat"),
    interval: document.getElementById("task-repeat-interval"), notes: document.getElementById("task-notes")
  };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let selectedDate = dateKey(today);
  let events = loadArray(STORAGE_KEY);
  let tasks = loadArray(TASK_STORAGE_KEY);
  const TIME_FORMAT_KEY = "ravensNook.calendar.timeFormat.v1";
  let timeFormat = localStorage.getItem(TIME_FORMAT_KEY) === "24" ? "24" : "12";
  let taskFilter = "all";
  let taskSort = "due";
  timeFormatSelect.value = timeFormat;

  function dateKey(date) {
    const y = date.getFullYear(), m = String(date.getMonth() + 1).padStart(2, "0"), d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  function parseDate(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  function loadArray(key) {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(saved) ? saved.filter(Boolean) : [];
    } catch (error) { return []; }
  }
  function saveEvents() { localStorage.setItem(STORAGE_KEY, JSON.stringify(events)); }
  function saveTasks() { localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(tasks)); }
  function makeId(prefix) {
    return (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function")
      ? crypto.randomUUID()
      : `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  }
  function sortedEvents(list) {
    return [...list].sort((a, b) => (a.time || "00:00").localeCompare(b.time || "00:00") || a.title.localeCompare(b.title));
  }
  function formatTime(value) {
    if (!value) return "";
    if (timeFormat === "24") return value;
    const [hours, minutes] = value.split(":").map(Number);
    return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
  }
  function dueTasksFor(date) { return tasks.filter(task => task.dueDate === date && !task.completed); }
  function renderCalendar() {
    monthLabel.textContent = visibleMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    const year = visibleMonth.getFullYear(), month = visibleMonth.getMonth();
    const first = new Date(year, month, 1), start = new Date(year, month, 1 - first.getDay());
    const dayCells = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(start); date.setDate(start.getDate() + i);
      const key = dateKey(date);
      const dayEvents = sortedEvents(events.filter(event => event.date === key));
      const dayTasks = dueTasksFor(key);
      const classes = ["day-cell"];
      if (date.getMonth() !== month) classes.push("outside");
      if (key === dateKey(today)) classes.push("today");
      const eventChips = dayEvents.slice(0, 2).map(event =>
        `<span class="event-chip ${escapeHtml((event.category || "").toLowerCase())}">${escapeHtml(event.allDay ? event.title : `${event.time ? formatTime(event.time) + " · " : ""}${event.title}`)}</span>`
      ).join("");
      const taskChip = dayTasks.length ? `<span class="event-chip task-due-dot">${dayTasks.length} task${dayTasks.length === 1 ? "" : "s"} due</span>` : "";
      const more = dayEvents.length > 2 ? `<span class="more-events">+${dayEvents.length - 2} more</span>` : "";
      dayCells.push(`<button type="button" class="${classes.join(" ")}" data-date="${key}" aria-label="${date.toLocaleDateString()}${dayEvents.length ? `, ${dayEvents.length} events` : ""}${dayTasks.length ? `, ${dayTasks.length} tasks due` : ""}">
        <span class="day-number">${date.getDate()}</span><span class="day-events">${eventChips}${taskChip}${more}</span>
      </button>`);
    }
    grid.querySelectorAll(".day-cell").forEach(cell => cell.remove());
    grid.insertAdjacentHTML("beforeend", dayCells.join(""));
    grid.querySelectorAll(".day-cell").forEach(cell => cell.addEventListener("click", () => {
      selectedDate = cell.dataset.date; renderAgenda();
      openDialog();
    }));
  }
  function renderAgenda() {
    const dayEvents = sortedEvents(events.filter(event => event.date === selectedDate));
    const dayTasks = tasks.filter(task => task.dueDate === selectedDate);
    agendaDate.textContent = parseDate(selectedDate).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
    eventCount.textContent = `${dayEvents.length} event${dayEvents.length === 1 ? "" : "s"} · ${dayTasks.length} task${dayTasks.length === 1 ? "" : "s"}`;
    const eventMarkup = dayEvents.map(event => {
      const details = [event.allDay ? "All day" : (event.time ? formatTime(event.time) : "Time not set"), event.category, event.notes].filter(Boolean);
      return `<article class="agenda-item"><div class="agenda-date-mark"><strong>${parseDate(event.date).getDate()}</strong><span>${parseDate(event.date).toLocaleDateString(undefined, { month: "short" })}</span></div>
        <div class="agenda-details"><strong>${escapeHtml(event.title)}</strong><small>${escapeHtml(details.join(" · "))}</small></div><button class="agenda-edit" type="button" data-edit-event="${escapeHtml(event.id)}">Edit</button></article>`;
    }).join("");
    const taskMarkup = dayTasks.map(task => `<article class="agenda-item task-due-dot">
      <div class="agenda-date-mark"><strong>✓</strong><span>TASK</span></div>
      <div class="agenda-details"><strong>${escapeHtml(task.title)}</strong><small>${escapeHtml(`${task.priority} priority · ${task.category}`)}</small></div>
      <button class="agenda-edit" type="button" data-edit-task="${escapeHtml(task.id)}">Edit</button></article>`).join("");
    agendaList.innerHTML = eventMarkup + taskMarkup || '<p class="empty-state">Nothing planned for this day. A fresh page. ✧</p>';
    agendaList.querySelectorAll("[data-edit-event]").forEach(button => button.addEventListener("click", () => {
      const event = events.find(item => item.id === button.dataset.editEvent); if (event) openDialog(event);
    }));
    agendaList.querySelectorAll("[data-edit-task]").forEach(button => button.addEventListener("click", () => {
      const task = tasks.find(item => item.id === button.dataset.editTask); if (task) openTaskDialog(task);
    }));
  }
  function renderTasks() {
    const list = document.getElementById("task-list");
    const summary = document.getElementById("task-summary");
    const openCount = tasks.filter(task => !task.completed).length;
    const completedCount = tasks.length - openCount;
    const overdueCount = tasks.filter(task => !task.completed && task.dueDate && task.dueDate < dateKey(today)).length;
    const upcomingCount = tasks.filter(task => !task.completed && task.dueDate && task.dueDate >= dateKey(today)).length;
    summary.textContent = `${openCount} to do · ${completedCount} completed · ${overdueCount} overdue · ${upcomingCount} upcoming`;
    let visible = tasks.filter(task => {
      if (taskFilter === "open") return !task.completed;
      if (taskFilter === "completed") return task.completed;
      if (taskFilter === "overdue") return !task.completed && task.dueDate && task.dueDate < dateKey(today);
      if (taskFilter === "upcoming") return !task.completed && task.dueDate && task.dueDate >= dateKey(today);
      return true;
    });
    const priorityRank = { Urgent: 0, High: 1, Normal: 2, Low: 3 };
    visible.sort((a, b) => {
      if (taskSort === "priority") return (priorityRank[a.priority] ?? 2) - (priorityRank[b.priority] ?? 2) || (a.dueDate || "9999-99-99").localeCompare(b.dueDate || "9999-99-99");
      if (taskSort === "created") return (b.createdAt || 0) - (a.createdAt || 0);
      return Number(a.completed) - Number(b.completed) || (a.dueDate || "9999-99-99").localeCompare(b.dueDate || "9999-99-99") || a.title.localeCompare(b.title);
    });
    if (!visible.length) {
      const messages = {
        completed: "No completed tasks just yet.",
        open: "You're all caught up. Lovely work. ✧",
        overdue: "No overdue tasks. That's a lovely sight. ✧",
        upcoming: "No upcoming tasks with due dates."
      };
      list.innerHTML = `<p class="empty-state">${messages[taskFilter] || "Your task list is waiting for its first little note. ✧"}</p>`;
      return;
    }
    list.innerHTML = visible.map(task => {
      const overdue = task.dueDate && task.dueDate < dateKey(today) && !task.completed;
      const dueText = task.dueDate ? `Due ${parseDate(task.dueDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}` : "No due date";
      const repeatText = task.repeat === "custom" ? `Every ${task.interval} days` : task.repeat && task.repeat !== "none" ? task.repeat[0].toUpperCase() + task.repeat.slice(1) : "";
      const meta = [dueText, task.category, repeatText].filter(Boolean).map(escapeHtml).join(" · ");
      return `<article class="task-item ${task.completed ? "completed" : ""} ${overdue ? "overdue task-due-dot" : ""}">
        <input class="task-check" type="checkbox" data-complete-task="${escapeHtml(task.id)}" aria-label="Mark ${escapeHtml(task.title)} ${task.completed ? "to do" : "completed"}" ${task.completed ? "checked" : ""}>
        <div class="task-main"><div class="task-title-line"><span class="task-title">${escapeHtml(task.title)}</span><span class="priority-tag ${escapeHtml(task.priority.toLowerCase())}">${escapeHtml(task.priority)}</span></div>
          <div class="task-meta"><span class="task-due-label ${overdue ? "overdue" : ""}">${meta}</span>${overdue ? ' · <span class="overdue">Overdue</span>' : ""}</div>${task.notes ? `<div class="task-notes">${escapeHtml(task.notes)}</div>` : ""}</div>
        <div class="task-actions"><button class="task-action" type="button" data-edit-task="${escapeHtml(task.id)}">Edit</button></div>
      </article>`;
    }).join("");
    list.querySelectorAll("[data-complete-task]").forEach(input => input.addEventListener("change", () => {
      const task = tasks.find(item => item.id === input.dataset.completeTask);
      if (!task) return;
      if (input.checked && task.repeat && task.repeat !== "none") {
        if (task.dueDate) {
          const nextDate = parseDate(task.dueDate);
          if (task.repeat === "daily") nextDate.setDate(nextDate.getDate() + 1);
          else if (task.repeat === "weekly") nextDate.setDate(nextDate.getDate() + 7);
          else if (task.repeat === "monthly") nextDate.setMonth(nextDate.getMonth() + 1);
          else if (task.repeat === "custom") nextDate.setDate(nextDate.getDate() + Math.max(1, Number(task.interval) || 1));
          else {
            task.completed = true;
            saveTasks(); renderTasks(); renderCalendar(); renderAgenda();
            return;
          }
          tasks.push({
            ...task,
            id: makeId("task"),
            dueDate: dateKey(nextDate),
            completed: false,
            createdAt: Date.now()
          });
        } else {
          // A repeating task without a due date cannot calculate a next date.
          // Keep the completion, but do not invent a schedule.
          task.completed = true;
          saveTasks(); renderTasks(); renderCalendar(); renderAgenda();
          return;
        }
      }
      task.completed = input.checked;
      saveTasks(); renderTasks(); renderCalendar(); renderAgenda();
    }));
    list.querySelectorAll("[data-edit-task]").forEach(button => button.addEventListener("click", () => {
      const task = tasks.find(item => item.id === button.dataset.editTask); if (task) openTaskDialog(task);
    }));
  }
  function render() { renderCalendar(); renderAgenda(); renderTasks(); }
  function openDialog(event = null) {
    form.reset(); document.getElementById("form-error").textContent = "";
    fields.id.value = event ? event.id : ""; fields.title.value = event ? event.title : "";
    fields.date.value = event ? event.date : selectedDate; fields.category.value = event ? event.category : "Personal";
    fields.allDay.checked = Boolean(event && event.allDay); fields.time.value = event ? (event.time || "") : "";
    fields.notes.value = event ? (event.notes || "") : "";
    document.getElementById("dialog-title").textContent = event ? "Edit event" : "Add an event";
    document.getElementById("delete-event").hidden = !event; toggleTime(); dialog.showModal(); fields.title.focus();
  }
  function toggleTime() {
    document.getElementById("time-field").hidden = fields.allDay.checked;
    fields.time.required = !fields.allDay.checked;
  }
  function openTaskDialog(task = null) {
    taskForm.reset(); document.getElementById("task-form-error").textContent = "";
    taskFields.id.value = task ? task.id : ""; taskFields.title.value = task ? task.title : "";
    taskFields.dueDate.value = task ? (task.dueDate || "") : selectedDate;
    taskFields.priority.value = task ? task.priority : "Normal";
    taskFields.category.value = task ? task.category : "Personal";
    taskFields.repeat.value = task ? (task.repeat || "none") : "none";
    taskFields.interval.value = task ? (task.interval || 2) : 2;
    taskFields.notes.value = task ? (task.notes || "") : "";
    document.getElementById("task-dialog-title").textContent = task ? "Edit task" : "Add a task";
    document.getElementById("delete-task").hidden = !task;
    toggleRepeatInterval(); taskDialog.showModal(); taskFields.title.focus();
  }
  function toggleRepeatInterval() {
    document.getElementById("task-repeat-interval-field").hidden = taskFields.repeat.value !== "custom";
  }
  document.getElementById("previous-month").addEventListener("click", () => { visibleMonth.setMonth(visibleMonth.getMonth() - 1); renderCalendar(); });
  document.getElementById("next-month").addEventListener("click", () => { visibleMonth.setMonth(visibleMonth.getMonth() + 1); renderCalendar(); });
  document.getElementById("today-button").addEventListener("click", () => {
    visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1); selectedDate = dateKey(today); render();
  });
  document.getElementById("add-event-button").addEventListener("click", () => openDialog());
  document.getElementById("close-dialog").addEventListener("click", () => dialog.close());
  document.getElementById("cancel-dialog").addEventListener("click", () => dialog.close());
  fields.allDay.addEventListener("change", toggleTime);
  document.getElementById("delete-event").addEventListener("click", () => {
    const id = fields.id.value; if (!id) return;
    events = events.filter(event => event.id !== id); saveEvents(); dialog.close(); render();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const title = fields.title.value.trim();
    if (!title || !fields.date.value) { document.getElementById("form-error").textContent = "Please add a title and date."; return; }
    if (!fields.allDay.checked && !fields.time.value) { document.getElementById("form-error").textContent = "Please choose a time, or mark this as an all-day event."; return; }
    const id = fields.id.value || makeId("event");
    const record = { id, title, date: fields.date.value, category: fields.category.value, allDay: fields.allDay.checked, time: fields.allDay.checked ? "" : fields.time.value, notes: fields.notes.value.trim() };
    const index = events.findIndex(item => item.id === id);
    if (index >= 0) events[index] = record; else events.push(record);
    selectedDate = record.date; const date = parseDate(selectedDate); visibleMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    saveEvents(); dialog.close(); render();
  });

  document.getElementById("add-task-button").addEventListener("click", () => openTaskDialog());
  document.getElementById("close-task-dialog").addEventListener("click", () => taskDialog.close());
  document.getElementById("cancel-task-dialog").addEventListener("click", () => taskDialog.close());
  taskFields.repeat.addEventListener("change", toggleRepeatInterval);
  document.getElementById("delete-task").addEventListener("click", () => {
    const id = taskFields.id.value; if (!id) return;
    tasks = tasks.filter(task => task.id !== id); saveTasks(); taskDialog.close(); render();
  });
  taskForm.addEventListener("submit", event => {
    event.preventDefault();
    const title = taskFields.title.value.trim();
    const repeat = taskFields.repeat.value;
    const interval = Math.max(1, Math.min(365, Number(taskFields.interval.value) || 1));
    if (!title) { document.getElementById("task-form-error").textContent = "Please add a task title."; return; }
    if (repeat === "custom" && (!taskFields.interval.value || interval < 1)) {
      document.getElementById("task-form-error").textContent = "Choose a repeat interval of at least one day."; return;
    }
    const id = taskFields.id.value || makeId("task");
    const old = tasks.find(item => item.id === id);
    const record = {
      id, title, dueDate: taskFields.dueDate.value, priority: taskFields.priority.value,
      category: taskFields.category.value, repeat, interval, notes: taskFields.notes.value.trim(),
      completed: old ? Boolean(old.completed) : false,
      createdAt: old ? (old.createdAt || Date.now()) : Date.now()
    };
    const index = tasks.findIndex(item => item.id === id);
    if (index >= 0) tasks[index] = record; else tasks.push(record);
    if (record.dueDate) {
      selectedDate = record.dueDate;
      const date = parseDate(selectedDate); visibleMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    }
    saveTasks(); taskDialog.close(); render();
  });
  document.getElementById("task-sort").addEventListener("change", event => {
    taskSort = event.target.value;
    renderTasks();
  });
  document.querySelectorAll(".task-filter").forEach(button => button.addEventListener("click", () => {
    taskFilter = button.dataset.filter;
    document.querySelectorAll(".task-filter").forEach(item => {
      const active = item === button; item.classList.toggle("active", active); item.setAttribute("aria-pressed", String(active));
    });
    renderTasks();
  }));
  timeFormatSelect.addEventListener("change", () => {
    timeFormat = timeFormatSelect.value === "24" ? "24" : "12";
    localStorage.setItem(TIME_FORMAT_KEY, timeFormat); render();
  });
  render();
})();
