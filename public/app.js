const API = "/api";
const TOKEN_KEY = "event_app_token";
const USER_KEY = "event_app_user";

const state = {
  token: sessionStorage.getItem(TOKEN_KEY) || null,
  user: readStoredUser(),
  page: 1,
  limit: 10,
  totalPages: 1,
  status: "",
  adminScope: "all",
};

function readStoredUser() {
  const raw = sessionStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    sessionStorage.removeItem(USER_KEY);
    return null;
  }
}

function logout(msg = "") {
  state.token = null;
  state.user = null;
  state.page = 1;
  state.totalPages = 1;
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
  render();
  if (msg) setMessage(msg, "error");
}

function setMessage(text, type = "info") {
  const el = document.querySelector("#message");
  if (!el) return;
  el.textContent = text;
  el.dataset.type = type;
  el.classList.toggle("hidden", !text);
}

async function api(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const res = await fetch(`${API}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    if (res.status === 401 && state.token) {
      logout("Сесія завершилася або токен недійсний. Увійдіть знову.");
      throw new Error(data?.error?.message || "Неавторизовано");
    }

    const base = data?.error?.message || `Помилка запиту (${res.status})`;
    const details = Array.isArray(data?.error?.details)
      ? data.error.details.map((item) => item?.message || item?.field).filter(Boolean)
      : [];
    throw new Error(details.length ? `${base}: ${details.join("; ")}` : base);
  }

  return data;
}

async function login(email, password) {
  const res = await api("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  const token = res?.data?.token;
  const user = res?.data?.user;
  if (!token || !user) {
    throw new Error("Некоректна відповідь сервера при вході");
  }
  state.token = token;
  state.user = user;
  state.page = 1;
  state.adminScope = "all";
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
}

async function loadTasks() {
  if (!state.token) return;

  const params = new URLSearchParams({
    page: String(state.page),
    limit: String(state.limit),
    sort: "-createdAt",
  });

  if (state.status) {
    params.set("status", state.status);
  }

  if (state.user?.role === "admin" && state.adminScope === "mine" && state.user?.id) {
    params.set("owner", state.user.id);
  }

  const res = await api(`/events?${params.toString()}`);
  const items = Array.isArray(res?.data) ? res.data : [];
  state.totalPages = Math.max(1, Number(res?.meta?.totalPages) || 1);

  if (state.page > state.totalPages) {
    state.page = state.totalPages;
    await loadTasks();
    return;
  }

  renderTasks(items);
  renderPagination();
}

async function createTask(title) {
  await api("/events", {
    method: "POST",
    body: {
      title,
      capacity: 50,
      eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
  });
}

async function changeStatus(id, status) {
  await api(`/events/${id}`, {
    method: "PATCH",
    body: { status },
  });
}

async function removeTask(id) {
  await api(`/events/${id}`, {
    method: "DELETE",
  });
}

function renderTasks(tasks) {
  const list = document.querySelector("#tasks-list");
  if (!list) return;
  list.replaceChildren();

  if (tasks.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "Записів не знайдено";
    list.appendChild(empty);
    return;
  }

  for (const task of tasks) {
    const li = document.createElement("li");

    const titleEl = document.createElement("span");
    titleEl.textContent = task.title ?? "";

    const select = document.createElement("select");
    const initialStatus = task.status ?? "planned";
    for (const st of ["planned", "ongoing", "completed"]) {
      const opt = document.createElement("option");
      opt.value = st;
      opt.textContent = st;
      opt.selected = initialStatus === st;
      select.appendChild(opt);
    }

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.textContent = "Видалити";

    select.addEventListener("change", async () => {
      const prevStatus = select.dataset.currentStatus ?? initialStatus;
      const nextStatus = select.value;
      select.disabled = true;
      delBtn.disabled = true;
      setMessage("");

      try {
        await changeStatus(task.id, nextStatus);
        select.dataset.currentStatus = nextStatus;
        await loadTasks();
      } catch (err) {
        select.value = prevStatus;
        setMessage(err?.message || "Помилка виконання операції", "error");
      } finally {
        select.disabled = false;
        delBtn.disabled = false;
      }
    });
    select.dataset.currentStatus = initialStatus;

    delBtn.addEventListener("click", async () => {
      select.disabled = true;
      delBtn.disabled = true;
      try {
        await act(() => removeTask(task.id));
      } finally {
        select.disabled = false;
        delBtn.disabled = false;
      }
    });

    li.append(titleEl, select, delBtn);
    list.appendChild(li);
  }
}

function renderPagination() {
  const info = document.querySelector("#page-info");
  const prev = document.querySelector("#prev-page");
  const next = document.querySelector("#next-page");
  if (info) info.textContent = `Сторінка ${state.page} з ${state.totalPages}`;
  if (prev) prev.disabled = state.page <= 1;
  if (next) next.disabled = state.page >= state.totalPages;
}

function render() {
  const authed = Boolean(state.token && state.user);
  document.querySelector("#auth-section")?.classList.toggle("hidden", authed);
  document.querySelector("#app-section")?.classList.toggle("hidden", !authed);

  const userInfo = document.querySelector("#user-info");
  if (userInfo) {
    userInfo.textContent = authed ? `${state.user.name} (${state.user.role})` : "";
  }

  const adminWrap = document.querySelector("#admin-scope-wrap");
  const adminSelect = document.querySelector("#admin-scope");
  const isAdmin = state.user?.role === "admin";
  if (adminWrap) adminWrap.classList.toggle("hidden", !isAdmin);
  if (adminSelect && isAdmin) adminSelect.value = state.adminScope;
}

async function act(fn) {
  setMessage("");
  try {
    await fn();
    await loadTasks();
  } catch (err) {
    setMessage(err?.message || "Помилка виконання операції", "error");
  }
}

document.querySelector("#login-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  setMessage("");
  const form = e.currentTarget;
  const email = form.elements.email?.value?.trim() || "";
  const password = form.elements.password?.value || "";

  try {
    await login(email, password);
    render();
    await loadTasks();
  } catch (err) {
    setMessage(err?.message || "Не вдалося увійти", "error");
  }
});

document.querySelector("#logout-btn")?.addEventListener("click", () => logout());

document.querySelector("#create-task-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = e.currentTarget.elements.title;
  const title = input?.value?.trim() || "";
  await act(async () => {
    await createTask(title);
    if (input) input.value = "";
  });
});

document.querySelector("#status-filter")?.addEventListener("change", async (e) => {
  state.status = e.currentTarget.value;
  state.page = 1;
  await act(loadTasks);
});

document.querySelector("#admin-scope")?.addEventListener("change", async (e) => {
  state.adminScope = e.currentTarget.value;
  state.page = 1;
  await act(loadTasks);
});

document.querySelector("#prev-page")?.addEventListener("click", async () => {
  if (state.page > 1) {
    state.page -= 1;
    await act(loadTasks);
  }
});

document.querySelector("#next-page")?.addEventListener("click", async () => {
  if (state.page < state.totalPages) {
    state.page += 1;
    await act(loadTasks);
  }
});

render();
if (state.token && state.user) {
  act(loadTasks);
}