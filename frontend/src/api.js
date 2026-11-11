// The browser calls /api on the same host; the Gateway (or the dev proxy) routes it to the backend.
async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(typeof data?.detail === "string" ? data.detail : "Something went wrong. Try again.");
  }
  return data;
}

export const listTodos = () => request("/todos");
export const createTodo = (title) => request("/todos", { method: "POST", body: JSON.stringify({ title }) });
export const updateTodo = (id, changes) =>
  request(`/todos/${id}`, { method: "PATCH", body: JSON.stringify(changes) });
export const deleteTodo = (id) => request(`/todos/${id}`, { method: "DELETE" });
