(() => {
  "use strict";
  const STORAGE_KEY = "ravensNook.calendar.events.v1";
  const TASK_STORAGE_KEY = "ravensNook.calendar.tasks.v1";
  const IMPORTANT_STORAGE_KEY = "ravensNook.calendar.importantDates.v1";
  const HABIT_STORAGE_KEY = "ravensNook.calendar.habits.v1";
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
  let importantDates = loadArray(IMPORTANT_STORAGE_KEY);
  let habits = loadArray(HABIT_STORAGE_KEY);
  let importantFilter = "all";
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
            saveTasks(); renderTasks(); renderCalendar(); renderAgenda(); renderDashboard();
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
          saveTasks(); renderTasks(); renderCalendar(); renderAgenda(); renderDashboard();
          return;
        }
      }
      task.completed = input.checked;
      saveTasks(); renderTasks(); renderCalendar(); renderAgenda(); renderDashboard();
    }));
    list.querySelectorAll("[data-edit-task]").forEach(button => button.addEventListener("click", () => {
      const task = tasks.find(item => item.id === button.dataset.editTask); if (task) openTaskDialog(task);
    }));
  }
  function saveImportantDates() {
    localStorage.setItem(IMPORTANT_STORAGE_KEY, JSON.stringify(importantDates));
  }
  function nextImportantDate(item) {
    const source = parseDate(item.date);
    if (!item.annual) return source;
    const thisYear = new Date(today.getFullYear(), source.getMonth(), source.getDate());
    thisYear.setHours(0, 0, 0, 0);
    if (thisYear < today) thisYear.setFullYear(thisYear.getFullYear() + 1);
    return thisYear;
  }
  function daysUntil(date) {
    const a = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const b = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    return Math.round((b - a) / 86400000);
  }
  function renderImportantDates() {
    const list = document.getElementById("important-list");
    const summary = document.getElementById("important-summary");
    const sorted = importantDates.map(item => ({ ...item, nextDate: nextImportantDate(item) }))
      .sort((a, b) => a.nextDate - b.nextDate);
    const upcoming = sorted.filter(item => daysUntil(item.nextDate) >= 0);
    summary.textContent = `${importantDates.length} saved · ${upcoming.length} upcoming`;
    const visible = sorted.filter(item => {
      if (importantFilter === "upcoming") return daysUntil(item.nextDate) >= 0;
      if (importantFilter === "birthdays") return item.type === "Birthday";
      if (importantFilter === "anniversaries") return item.type === "Anniversary";
      if (importantFilter === "other") return !["Birthday", "Anniversary"].includes(item.type);
      return true;
    });
    if (!visible.length) {
      list.innerHTML = '<p class="empty-state">No dates in this little collection yet. ✧</p>';
      return;
    }
    list.innerHTML = visible.map(item => {
      const date = item.nextDate;
      const days = daysUntil(date);
      const when = days === 0 ? "Today" : days === 1 ? "Tomorrow" : days > 1 ? `In ${days} days` : `${Math.abs(days)} days ago`;
      const reminder = Number(item.reminder) > 0 ? `${item.reminder} day${Number(item.reminder) === 1 ? "" : "s"} before` : "On the day";
      const details = [item.type, item.annual ? "Repeats yearly" : "One-time", when].join(" · ");
      return `<article class="important-item">
        <div class="important-date-mark"><strong>${date.getDate()}</strong><span>${date.toLocaleDateString(undefined, { month: "short" })}</span></div>
        <div class="important-main"><strong>${escapeHtml(item.name)}</strong><div class="important-meta">${escapeHtml(details)}</div>
          <span class="reminder-pill">Reminder: ${escapeHtml(reminder)}</span>
          ${item.notes ? `<div class="important-note">${escapeHtml(item.notes)}</div>` : ""}
        </div>
        <div class="important-actions"><button class="important-action" type="button" data-edit-important="${escapeHtml(item.id)}">Edit</button></div>
      </article>`;
    }).join("");
    list.querySelectorAll("[data-edit-important]").forEach(button => button.addEventListener("click", () => {
      const item = importantDates.find(entry => entry.id === button.dataset.editImportant);
      if (item) openImportantDialog(item);
    }));
  }
  function openImportantDialog(item = null) {
    const form = document.getElementById("important-form");
    form.reset();
    document.getElementById("important-form-error").textContent = "";
    document.getElementById("important-id").value = item ? item.id : "";
    document.getElementById("important-name").value = item ? item.name : "";
    document.getElementById("important-type").value = item ? item.type : "Birthday";
    document.getElementById("important-date").value = item ? item.date : selectedDate;
    document.getElementById("important-annual").checked = item ? Boolean(item.annual) : false;
    document.getElementById("important-reminder").value = item ? String(item.reminder || 0) : "0";
    document.getElementById("important-notes").value = item ? (item.notes || "") : "";
    document.getElementById("important-dialog-title").textContent = item ? "Edit important date" : "Add an important date";
    document.getElementById("delete-important").hidden = !item;
    document.getElementById("important-dialog").showModal();
    document.getElementById("important-name").focus();
  }
  function saveHabits() {
    localStorage.setItem(HABIT_STORAGE_KEY, JSON.stringify(habits));
  }
  function habitStreak(habit) {
    const checks = new Set(Array.isArray(habit.checkins) ? habit.checkins : []);
    let cursor = new Date(today);
    if (!checks.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    let streak = 0;
    while (checks.has(dateKey(cursor)) && streak < 3660) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }
  function habitPlannedOn(habit, date) {
    const frequency = habit.frequency || "daily";
    const day = date.getDay();
    if (frequency === "daily") return true;
    if (frequency === "weekdays") return day >= 1 && day <= 5;
    if (frequency === "weekly") return day === (Number(habit.weeklyDay ?? 1));
    if (frequency === "selected") return Array.isArray(habit.days) && habit.days.map(Number).includes(day);
    if (frequency === "3weekly") return true;
    return true;
  }
  function habitPeriodStats(habit, start, end) {
    const checks = new Set(Array.isArray(habit.checkins) ? habit.checkins : []);
    let planned = 0, completed = 0;
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      if (habitPlannedOn(habit, d)) {
        planned += 1;
        if (checks.has(dateKey(d))) completed += 1;
      }
    }
    if ((habit.frequency || "daily") === "3weekly") planned = Math.ceil((Math.max(0, Math.round((end-start)/86400000)+1) / 7) * 3);
    return { planned, completed };
  }
  function habitFrequencyLabel(habit) {
    const frequency = habit.frequency || "daily";
    if (frequency === "daily") return "Daily";
    if (frequency === "weekdays") return "Weekdays";
    if (frequency === "weekly") return "Weekly";
    if (frequency === "3weekly") return "3 times a week";
    if (frequency === "selected") {
      const names = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
      return (habit.days || []).map(Number).sort((a,b)=>a-b).map(day=>names[day]).join(", ") || "Choose days";
    }
    return "Daily";
  }
  function renderHabitStats() {
    const now = new Date(today);
    const weekStart = new Date(now); weekStart.setDate(now.getDate() - 6);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const week = habits.reduce((sum, habit) => { const v=habitPeriodStats(habit,weekStart,now); sum.planned+=v.planned; sum.completed+=v.completed; return sum; }, {planned:0,completed:0});
    const month = habits.reduce((sum, habit) => { const v=habitPeriodStats(habit,monthStart,now); sum.planned+=v.planned; sum.completed+=v.completed; return sum; }, {planned:0,completed:0});
    const pct = v => v.planned ? Math.min(100,Math.round(v.completed/v.planned*100)) : 0;
    document.getElementById("habit-week-percent").textContent = `${pct(week)}%`;
    document.getElementById("habit-week-detail").textContent = `${week.completed} of ${week.planned} planned check-ins`;
    document.getElementById("habit-month-percent").textContent = `${pct(month)}%`;
    document.getElementById("habit-month-detail").textContent = `${month.completed} of ${month.planned} planned check-ins`;
  }
  function renderHabits() {
    const list = document.getElementById("habit-list");
    const overview = document.getElementById("habit-overview");
    renderHabitStats();
    const todayKey = dateKey(today);
    const completed = habits.filter(habit => Array.isArray(habit.checkins) && habit.checkins.includes(todayKey)).length;
    overview.textContent = habits.length
      ? `${completed} of ${habits.length} tended today · ${habits.length} ${habits.length === 1 ? "habit" : "habits"} growing`
      : "Your garden is ready for its first seed. ✧";
    if (!habits.length) {
      list.innerHTML = '<p class="empty-state">Plant a habit to begin your garden. ✧</p>';
      return;
    }
    const week = [];
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(today);
      d.setDate(d.getDate() - offset);
      week.push({ key: dateKey(d), label: d.toLocaleDateString(undefined, { weekday: "narrow" }) });
    }
    list.innerHTML = habits.map(habit => {
      const checks = Array.isArray(habit.checkins) ? habit.checkins : [];
      const done = checks.includes(todayKey);
      const streak = habitStreak(habit);
      const weekDots = week.map(day => `<span class="habit-day ${checks.includes(day.key) ? "done" : ""}" title="${day.key}">${escapeHtml(day.label)}</span>`).join("");
      return `<article class="habit-card ${done ? "done-today" : ""}">
        <input class="habit-check" type="checkbox" data-habit-check="${escapeHtml(habit.id)}" aria-label="Mark ${escapeHtml(habit.name)} complete for today" ${done ? "checked" : ""}>
        <div class="habit-main">
          <div class="habit-name">${escapeHtml(habit.name)}</div>
          <div class="habit-meta">${escapeHtml(habit.category)} · ${escapeHtml(habitFrequencyLabel(habit))} · ${streak} day streak</div>
          <div class="habit-progress">${habitPeriodStats(habit, new Date(today.getFullYear(),today.getMonth(),1), today).completed} check-ins this month</div>
          <div class="habit-week" aria-label="Last seven days">${weekDots}</div>
          ${habit.intention ? `<div class="habit-intention">${escapeHtml(habit.intention)}</div>` : ""}
        </div>
        <div class="habit-actions"><button class="habit-action" type="button" data-edit-habit="${escapeHtml(habit.id)}">Edit</button></div>
      </article>`;
    }).join("");
    list.querySelectorAll("[data-habit-check]").forEach(input => input.addEventListener("change", () => {
      const habit = habits.find(item => item.id === input.dataset.habitCheck);
      if (!habit) return;
      if (!Array.isArray(habit.checkins)) habit.checkins = [];
      if (input.checked && !habit.checkins.includes(todayKey)) habit.checkins.push(todayKey);
      if (!input.checked) habit.checkins = habit.checkins.filter(key => key !== todayKey);
      saveHabits();
      renderHabits();
      renderDashboard();
    }));
    list.querySelectorAll("[data-edit-habit]").forEach(button => button.addEventListener("click", () => {
      const habit = habits.find(item => item.id === button.dataset.editHabit);
      if (habit) openHabitDialog(habit);
    }));
  }
  function openHabitDialog(habit = null) {
    const habitForm = document.getElementById("habit-form");
    habitForm.reset();
    document.getElementById("habit-form-error").textContent = "";
    document.getElementById("habit-id").value = habit ? habit.id : "";
    document.getElementById("habit-name").value = habit ? habit.name : "";
    document.getElementById("habit-category").value = habit ? habit.category : "Wellbeing";
    document.getElementById("habit-intention").value = habit ? (habit.intention || "") : "";
    document.getElementById("habit-frequency").value = habit ? (habit.frequency || "daily") : "daily";
    document.querySelectorAll(".habit-day-choice").forEach(box => { box.checked = Boolean(habit && Array.isArray(habit.days) && habit.days.map(Number).includes(Number(box.value))); });
    document.getElementById("habit-days-field").hidden = document.getElementById("habit-frequency").value !== "selected";
    document.getElementById("habit-dialog-title").textContent = habit ? "Tend this habit" : "Add a habit";
    document.getElementById("delete-habit").hidden = !habit;
    document.getElementById("habit-dialog").showModal();
    document.getElementById("habit-name").focus();
  }
  function renderDashboard() {
    const todayKey = dateKey(today);
    const dateNode = document.getElementById("dashboard-date");
    dateNode.textContent = today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
    const openTasks = tasks.filter(task => !task.completed);
    const overdue = openTasks.filter(task => task.dueDate && task.dueDate < todayKey);
    const todayTasks = openTasks.filter(task => task.dueDate === todayKey);
    const todayEvents = sortedEvents(events.filter(event => event.date === todayKey));
    const doneHabits = habits.filter(habit => Array.isArray(habit.checkins) && habit.checkins.includes(todayKey)).length;
    const nextSeven = new Date(today); nextSeven.setDate(nextSeven.getDate() + 7);
    const upcomingEvents = events.filter(event => event.date >= todayKey && event.date <= dateKey(nextSeven))
      .sort((a,b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""));
    const upcomingDates = importantDates.map(item => ({ ...item, nextDate: nextImportantDate(item) }))
      .filter(item => daysUntil(item.nextDate) >= 0)
      .sort((a,b) => a.nextDate - b.nextDate);
    document.getElementById("dash-tasks").textContent = String(openTasks.length);
    document.getElementById("dash-overdue").textContent = overdue.length ? `${overdue.length} overdue` : "Nothing overdue";
    document.getElementById("dash-habits").textContent = `${doneHabits} / ${habits.length}`;
    document.getElementById("dash-events").textContent = String(upcomingEvents.length);
    const todayList = document.getElementById("dash-today-list");
    const todayEntries = [
      ...todayEvents.map(event => ({ title: event.title, detail: event.allDay ? "All day" : (event.time ? formatTime(event.time) : "Time not set") })),
      ...todayTasks.map(task => ({ title: task.title, detail: `${task.priority} priority · Task` }))
    ];
    todayList.innerHTML = todayEntries.length
      ? todayEntries.map(item => `<div class="dashboard-entry">${escapeHtml(item.title)}<small>${escapeHtml(item.detail)}</small></div>`).join("")
      : '<p class="dashboard-empty">A little space for today’s plans.</p>';
    const nextList = document.getElementById("dash-next-list");
    const nextEntries = [
      ...upcomingEvents.slice(0,3).map(event => ({ date: parseDate(event.date), title: event.title, detail: event.allDay ? "All day" : (event.time ? formatTime(event.time) : "Time not set") })),
      ...upcomingDates.slice(0,3).map(item => ({ date: item.nextDate, title: item.name, detail: item.type }))
    ].sort((a,b) => a.date - b.date).slice(0,4);
    nextList.innerHTML = nextEntries.length
      ? nextEntries.map(item => `<div class="dashboard-entry">${escapeHtml(item.title)}<small>${escapeHtml(item.date.toLocaleDateString(undefined,{month:"short",day:"numeric"}))} · ${escapeHtml(item.detail)}</small></div>`).join("")
      : '<p class="dashboard-empty">Nothing waiting in the wings.</p>';
  }
  function render() { renderDashboard(); renderCalendar(); renderAgenda(); renderTasks(); renderImportantDates(); renderHabits(); }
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
  document.getElementById("add-habit-button").addEventListener("click", () => openHabitDialog());
  document.getElementById("habit-frequency").addEventListener("change", event => {
    document.getElementById("habit-days-field").hidden = event.target.value !== "selected";
  });
  document.getElementById("close-habit-dialog").addEventListener("click", () => document.getElementById("habit-dialog").close());
  document.getElementById("cancel-habit-dialog").addEventListener("click", () => document.getElementById("habit-dialog").close());
  document.getElementById("delete-habit").addEventListener("click", () => {
    const id = document.getElementById("habit-id").value;
    habits = habits.filter(habit => habit.id !== id);
    saveHabits(); document.getElementById("habit-dialog").close(); renderHabits(); renderDashboard();
  });
  document.getElementById("habit-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("habit-name").value.trim();
    if (!name) {
      document.getElementById("habit-form-error").textContent = "Please give your habit a name.";
      return;
    }
    const frequency = document.getElementById("habit-frequency").value;
    const selectedDays = Array.from(document.querySelectorAll(".habit-day-choice:checked")).map(box => Number(box.value));
    if (frequency === "selected" && !selectedDays.length) {
      document.getElementById("habit-form-error").textContent = "Choose at least one day for this habit.";
      return;
    }
    const id = document.getElementById("habit-id").value || makeId("habit");
    const old = habits.find(item => item.id === id);
    const record = {
      id, name,
      category: document.getElementById("habit-category").value,
      intention: document.getElementById("habit-intention").value.trim(),
      frequency,
      days: selectedDays,
      checkins: old && Array.isArray(old.checkins) ? old.checkins : []
    };
    const index = habits.findIndex(item => item.id === id);
    if (index >= 0) habits[index] = record; else habits.push(record);
    saveHabits(); document.getElementById("habit-dialog").close(); renderHabits(); renderDashboard();
  });
  document.getElementById("add-important-button").addEventListener("click", () => openImportantDialog());
  document.getElementById("close-important-dialog").addEventListener("click", () => document.getElementById("important-dialog").close());
  document.getElementById("cancel-important-dialog").addEventListener("click", () => document.getElementById("important-dialog").close());
  document.getElementById("delete-important").addEventListener("click", () => {
    const id = document.getElementById("important-id").value;
    importantDates = importantDates.filter(item => item.id !== id);
    saveImportantDates(); document.getElementById("important-dialog").close(); renderImportantDates(); renderDashboard(); renderDashboard();
  });
  document.getElementById("important-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("important-name").value.trim();
    const date = document.getElementById("important-date").value;
    if (!name || !date) {
      document.getElementById("important-form-error").textContent = "Please add a name and date.";
      return;
    }
    const idField = document.getElementById("important-id");
    const id = idField.value || makeId("important");
    const record = {
      id, name, date,
      type: document.getElementById("important-type").value,
      annual: document.getElementById("important-annual").checked,
      reminder: Number(document.getElementById("important-reminder").value) || 0,
      notes: document.getElementById("important-notes").value.trim()
    };
    const index = importantDates.findIndex(item => item.id === id);
    if (index >= 0) importantDates[index] = record; else importantDates.push(record);
    saveImportantDates(); document.getElementById("important-dialog").close(); renderImportantDates(); renderDashboard(); renderDashboard();
  });
  document.querySelectorAll(".important-filter").forEach(button => button.addEventListener("click", () => {
    importantFilter = button.dataset.importantFilter;
    document.querySelectorAll(".important-filter").forEach(item => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    renderImportantDates();
  }));
  timeFormatSelect.addEventListener("change", () => {
    timeFormat = timeFormatSelect.value === "24" ? "24" : "12";
    localStorage.setItem(TIME_FORMAT_KEY, timeFormat); render();
  });
  render();
})();
