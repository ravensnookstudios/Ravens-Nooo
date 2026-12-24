(() => {
  "use strict";
  const STORAGE_KEY = "ravensNook.calendar.events.v1";
  const grid = document.getElementById("calendar-grid");
  const monthLabel = document.getElementById("month-label");
  const agendaDate = document.getElementById("agenda-date");
  const agendaList = document.getElementById("agenda-list");
  const eventCount = document.getElementById("event-count");
  const timeFormatSelect = document.getElementById("time-format");
  const dialog = document.getElementById("event-dialog");
  const form = document.getElementById("event-form");
  const fields = {
    id: document.getElementById("event-id"),
    title: document.getElementById("event-title"),
    date: document.getElementById("event-date"),
    category: document.getElementById("event-category"),
    allDay: document.getElementById("event-all-day"),
    time: document.getElementById("event-time"),
    notes: document.getElementById("event-notes")
  };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let selectedDate = dateKey(today);
  let events = loadEvents();
  const TIME_FORMAT_KEY = "ravensNook.calendar.timeFormat.v1";
  let timeFormat = localStorage.getItem(TIME_FORMAT_KEY) === "24" ? "24" : "12";
  timeFormatSelect.value = timeFormat;

  function dateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  function parseDate(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  function loadEvents() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved.filter(item => item && item.id && item.title && item.date) : [];
    } catch (error) {
      return [];
    }
  }
  function saveEvents() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  }
  function sortedEvents(list) {
    return [...list].sort((a, b) => (a.time || "00:00").localeCompare(b.time || "00:00") || a.title.localeCompare(b.title));
  }
  function formatTime(value) {
    if (!value) return "";
    if (timeFormat === "24") return value;
    const [hours, minutes] = value.split(":").map(Number);
    const suffix = hours >= 12 ? "PM" : "AM";
    const displayHour = hours % 12 || 12;
    return `${displayHour}:${String(minutes).padStart(2, "0")} ${suffix}`;
  }
  function renderCalendar() {
    monthLabel.textContent = visibleMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" });
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const first = new Date(year, month, 1);
    const start = new Date(year, month, 1 - first.getDay());
    const dayCells = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      const key = dateKey(date);
      const dayEvents = sortedEvents(events.filter(event => event.date === key));
      const classes = ["day-cell"];
      if (date.getMonth() !== month) classes.push("outside");
      if (key === dateKey(today)) classes.push("today");
      const chips = dayEvents.slice(0, 2).map(event =>
        `<span class="event-chip ${escapeHtml(event.category.toLowerCase())}">${escapeHtml(event.allDay ? event.title : `${event.time ? formatTime(event.time) + " · " : ""}${event.title}`)}</span>`
      ).join("");
      const more = dayEvents.length > 2 ? `<span class="more-events">+${dayEvents.length - 2} more</span>` : "";
      dayCells.push(`<button type="button" class="${classes.join(" ")}" data-date="${key}" aria-label="${date.toLocaleDateString()}${dayEvents.length ? `, ${dayEvents.length} events` : ""}">
        <span class="day-number">${date.getDate()}</span><span class="day-events">${chips}${more}</span>
      </button>`);
    }
    grid.querySelectorAll(".day-cell").forEach(cell => cell.remove());
    grid.insertAdjacentHTML("beforeend", dayCells.join(""));
    grid.querySelectorAll(".day-cell").forEach(cell => cell.addEventListener("click", () => {
      selectedDate = cell.dataset.date;
      openDialog();
    }));
  }
  function renderAgenda() {
    const dayEvents = sortedEvents(events.filter(event => event.date === selectedDate));
    agendaDate.textContent = parseDate(selectedDate).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
    eventCount.textContent = `${dayEvents.length} ${dayEvents.length === 1 ? "event" : "events"}`;
    if (!dayEvents.length) {
      agendaList.innerHTML = '<p class="empty-state">Nothing planned for this day. A fresh page. ✧</p>';
      return;
    }
    agendaList.innerHTML = dayEvents.map(event => {
      const date = parseDate(event.date);
      const details = [event.allDay ? "All day" : (event.time ? formatTime(event.time) : "Time not set"), event.category, event.notes].filter(Boolean);
      return `<article class="agenda-item">
        <div class="agenda-date-mark"><strong>${date.getDate()}</strong><span>${date.toLocaleDateString(undefined, { month: "short" })}</span></div>
        <div class="agenda-details"><strong>${escapeHtml(event.title)}</strong><small>${escapeHtml(details.join(" · "))}</small></div>
        <button class="agenda-edit" type="button" data-edit="${escapeHtml(event.id)}">Edit</button>
      </article>`;
    }).join("");
    agendaList.querySelectorAll("[data-edit]").forEach(button => button.addEventListener("click", () => {
      const event = events.find(item => item.id === button.dataset.edit);
      if (event) openDialog(event);
    }));
  }
  function render() { renderCalendar(); renderAgenda(); }
  function openDialog(event = null) {
    form.reset();
    document.getElementById("form-error").textContent = "";
    fields.id.value = event ? event.id : "";
    fields.title.value = event ? event.title : "";
    fields.date.value = event ? event.date : selectedDate;
    fields.category.value = event ? event.category : "Personal";
    fields.allDay.checked = Boolean(event && event.allDay);
    fields.time.value = event ? (event.time || "") : "";
    fields.notes.value = event ? (event.notes || "") : "";
    document.getElementById("dialog-title").textContent = event ? "Edit event" : "Add an event";
    document.getElementById("delete-event").hidden = !event;
    toggleTime();
    dialog.showModal();
    fields.title.focus();
  }
  function toggleTime() {
    document.getElementById("time-field").hidden = fields.allDay.checked;
    fields.time.required = !fields.allDay.checked;
  }
  timeFormatSelect.addEventListener("change", () => {
    timeFormat = timeFormatSelect.value === "24" ? "24" : "12";
    localStorage.setItem(TIME_FORMAT_KEY, timeFormat);
    render();
  });
  document.getElementById("previous-month").addEventListener("click", () => { visibleMonth.setMonth(visibleMonth.getMonth() - 1); renderCalendar(); });
  document.getElementById("next-month").addEventListener("click", () => { visibleMonth.setMonth(visibleMonth.getMonth() + 1); renderCalendar(); });
  document.getElementById("today-button").addEventListener("click", () => {
    visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    selectedDate = dateKey(today);
    render();
  });
  document.getElementById("add-event-button").addEventListener("click", () => openDialog());
  document.getElementById("close-dialog").addEventListener("click", () => dialog.close());
  document.getElementById("cancel-dialog").addEventListener("click", () => dialog.close());
  fields.allDay.addEventListener("change", toggleTime);
  document.getElementById("delete-event").addEventListener("click", () => {
    const id = fields.id.value;
    if (!id) return;
    events = events.filter(event => event.id !== id);
    saveEvents();
    dialog.close();
    render();
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const title = fields.title.value.trim();
    if (!title || !fields.date.value) {
      document.getElementById("form-error").textContent = "Please add a title and date.";
      return;
    }
    if (!fields.allDay.checked && !fields.time.value) {
      document.getElementById("form-error").textContent = "Please choose a time, or mark this as an all-day event.";
      return;
    }
    const id = fields.id.value || (crypto.randomUUID ? crypto.randomUUID() : `event-${Date.now()}`);
    const record = {
      id, title, date: fields.date.value, category: fields.category.value,
      allDay: fields.allDay.checked, time: fields.allDay.checked ? "" : fields.time.value,
      notes: fields.notes.value.trim()
    };
    const index = events.findIndex(item => item.id === id);
    if (index >= 0) events[index] = record; else events.push(record);
    selectedDate = record.date;
    const date = parseDate(selectedDate);
    visibleMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    saveEvents();
    dialog.close();
    render();
  });
  render();
})();
