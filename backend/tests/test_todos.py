def test_health_and_ready(client):
    assert client.get("/health").json() == {"status": "ok"}
    assert client.get("/ready").json() == {"status": "ready"}


def test_todo_lifecycle(client):
    created = client.post("/api/todos", json={"title": "Buy milk"})
    assert created.status_code == 201
    todo = created.json()
    assert todo["title"] == "Buy milk"
    assert todo["done"] is False

    assert len(client.get("/api/todos").json()) == 1

    updated = client.patch(f"/api/todos/{todo['id']}", json={"done": True})
    assert updated.status_code == 200
    assert updated.json()["done"] is True

    assert client.delete(f"/api/todos/{todo['id']}").status_code == 204
    assert client.get("/api/todos").json() == []


def test_empty_title_is_rejected(client):
    assert client.post("/api/todos", json={"title": ""}).status_code == 422


def test_unknown_todo_returns_404(client):
    assert client.patch("/api/todos/999", json={"done": True}).status_code == 404
    assert client.delete("/api/todos/999").status_code == 404

def test_metrics_endpoint(client):
    client.get("/api/todos")
    response = client.get("/metrics")
    assert response.status_code == 200
    assert "http_requests_total" in response.text
    assert "/api/todos" in response.text