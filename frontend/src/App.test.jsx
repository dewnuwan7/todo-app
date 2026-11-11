import { render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import App from "./App.jsx";

function mockFetch(body) {
  globalThis.fetch = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => body,
  });
}

afterEach(() => vi.restoreAllMocks());

test("shows an empty state when there are no todos", async () => {
  mockFetch([]);
  render(<App />);
  expect(await screen.findByText(/nothing to do yet/i)).toBeTruthy();
});

test("lists todos from the API", async () => {
  mockFetch([{ id: 1, title: "Buy milk", done: false, created_at: "2026-11-10T00:00:00Z" }]);
  render(<App />);
  expect(await screen.findByText("Buy milk")).toBeTruthy();
});
