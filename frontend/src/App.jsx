import { useEffect, useState } from "react";
import { createTodo, deleteTodo, listTodos, updateTodo } from "./api";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function attempt(action) {
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    attempt(async () => setTodos(await listTodos())).finally(() => setLoading(false));
  }, []);

  const add = (event) => {
    event.preventDefault();
    const text = title.trim();
    if (!text) return;
    attempt(async () => {
      const todo = await createTodo(text);
      setTodos((current) => [...current, todo]);
      setTitle("");
    });
  };

  const toggle = (todo) =>
    attempt(async () => {
      const updated = await updateTodo(todo.id, { done: !todo.done });
      setTodos((current) => current.map((t) => (t.id === todo.id ? updated : t)));
    });

  const remove = (todo) =>
    attempt(async () => {
      await deleteTodo(todo.id);
      setTodos((current) => current.filter((t) => t.id !== todo.id));
    });

  return (
    <main className="mx-auto w-full max-w-md px-4 py-16 text-zinc-900">

      <h1 className="text-2xl font-semibold tracking-tight">New Title Update</h1>


      <form onSubmit={add} className="mt-6 flex gap-2">
        <input
          aria-label="New todo"
          placeholder="Add a todo"
          value={title}
          maxLength={200}
          onChange={(event) => setTitle(event.target.value)}
          className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
        />
        <button
          type="submit"
          className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
        >
          Add
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {loading ? (
        <p className="mt-8 text-sm text-zinc-500">Loading…</p>
      ) : todos.length === 0 ? (
        <p className="mt-8 text-sm text-zinc-500">Nothing to do yet. Add your first todo above.</p>
      ) : (
        <ul className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200">
          {todos.map((todo) => (
            <li key={todo.id} className="flex items-center gap-3 py-3">
              <input
                id={`todo-${todo.id}`}
                type="checkbox"
                checked={todo.done}
                onChange={() => toggle(todo)}
                className="size-4 accent-zinc-900"
              />
              <label
                htmlFor={`todo-${todo.id}`}
                className={`flex-1 break-words text-sm ${todo.done ? "text-zinc-400 line-through" : ""}`}
              >
                {todo.title}
              </label>
              <button
                type="button"
                onClick={() => remove(todo)}
                aria-label={`Delete ${todo.title}`}
                className="text-sm text-zinc-400 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
