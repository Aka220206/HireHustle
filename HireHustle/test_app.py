import os

os.environ["DATABASE_URL"] = "sqlite://"
from app import app, db
import pytest


@pytest.fixture
def client():
    with app.app_context():
        db.create_all()
    c = app.test_client()
    yield c
    with app.app_context():
        db.drop_all()


def api(c, method, path, **fields):
    token = c.get("/api/state").json["csrf"]
    return c.open("/api/" + path, method=method, json=fields, headers={"X-CSRF": token})


def signup(c, email="a@example.org"):
    return api(c, "POST", "signup", name="A", email=email, password="test-pass")


def test_auth(client):
    c = client
    assert c.post("/api/signup", json={}).status_code == 403
    key = signup(c).json["key"]
    api(c, "POST", "logout")
    assert c.get("/api/tasks").status_code == 401
    assert (
        api(
            c, "POST", "reset", email="a@example.org", key=key, password="another-one"
        ).status_code
        == 200
    )
    assert (
        api(
            c, "POST", "reset", email="a@example.org", key=key, password="another-one"
        ).status_code
        == 403
    )


def test_pipeline(client):
    c = client
    signup(c)
    api(c, "POST", "applications", name="Example", role="SDE", status="Applied")
    d = api(c, "PATCH", "applications/1", status="Interview").json["data"]
    assert len(d["history"]) == 2 and len(d["xp"]) == 1
    other = app.test_client()
    signup(other, "b@example.org")
    assert api(other, "PATCH", "applications/1", name="bad").status_code == 404
    assert (
        api(
            other, "POST", "tasks", application=1, name="bad", deadline="2026-01-01"
        ).status_code
        == 404
    )
    assert api(other, "DELETE", "applications/1").status_code == 404
    assert c.get("/api/applications/1").json["name"] == "Example"
    d = api(
        c,
        "POST",
        "interviews",
        application=1,
        name="HR",
        deadline="2026-12-30",
        time="10:00",
    ).json["data"]
    assert len(d["tasks"]) == 2
    assert not api(c, "DELETE", "applications/1").json["data"]["tasks"]


def test_prep(client):
    c = client
    signup(c)
    d = api(c, "POST", "projects", name="Test").json["data"]
    assert len(d["milestones"]) == 9
    for s in ["Done", "To do", "Done"]:
        d = api(c, "PATCH", "milestones/1", status=s).json["data"]
    assert len(d["xp"]) == 1
    assert (
        api(
            c, "POST", "practice", topic=1, date="2026-12-30", attempted=3, correct=4
        ).status_code
        == 400
    )
    assert (
        api(
            c,
            "POST",
            "problems",
            name="Sort",
            topic=1,
            date="2026-12-30",
            status="Solved",
        ).json["data"]["xp"][-1]["points"]
        == 10
    )
    assert not api(c, "DELETE", "projects/1").json["data"]["milestones"]


def test_deleted_session(client):
    c = client
    signup(c)
    second = app.test_client()
    api(second, "POST", "login", email="a@example.org", password="test-pass")
    assert second.get("/api/state").json["profile"]["email"] == "a@example.org"
    assert api(c, "DELETE", "profile", current="test-pass").status_code == 200
    signup(c, "new@example.org")
    assert "profile" not in second.get("/api/state").json


def test_form_order(client):
    fields = signup(client).json["forms"]["applications"]
    assert list(fields)[:4] == ["name", "role", "status", "link"]


def test_recurring_tasks_and_revisions(client):
    c = client
    signup(c)
    api(c, "POST", "tasks", name="Review", repeat="Weekly", deadline="2026-12-30")
    for v in [True, False, True]:
        d = api(c, "PATCH", "tasks/1", done=v).json["data"]
    assert len(d["tasks"]) == 2 and d["tasks"][1]["deadline"] == "2027-01-06"
    assert len(d["xp"]) == 1
    api(c, "POST", "problems", name="Sort", topic=4, status="Solved", date="2026-12-30")
    d = api(c, "PATCH", "problems/1", revision="2027-01-01").json["data"]
    assert d["problems"][0]["revision"] == "2027-01-01" and len(d["xp"]) == 2


def test_demo_and_template(client):
    c = client
    d = api(c, "POST", "demo").json["data"]
    assert len(d["applications"]) == 24
    api(c, "POST", "logout")
    d = signup(c).json["data"]
    assert not d["applications"] and not d["logs"]
    for _ in range(2):
        d = api(
            c, "PATCH", "profile", ready=True, roles=["AI Engineer", "Data Analyst"]
        ).json["data"]
    assert len(d["roadmaps"]) == 14
