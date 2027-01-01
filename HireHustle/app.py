import os, re, secrets, sqlite3, time, hashlib
from datetime import date, datetime, timedelta, timezone
from urllib.parse import urlparse
from dotenv import load_dotenv
from flask import Flask, request, session, send_from_directory, abort, g
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from sqlalchemy import event
from sqlalchemy.engine import Engine
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.exceptions import HTTPException
from catalog import forms, required, topics, roles, stages

load_dotenv()


def utc_now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


app = Flask(__name__, static_folder=None)
app.json.sort_keys = False  # Keep quick-add fields in catalogue order.
production = os.getenv("PRODUCTION") == "1"
if production and len(os.getenv("SECRET_KEY", "")) < 32:
    raise RuntimeError("Set SECRET_KEY")
app.config.update(
    SECRET_KEY=os.getenv("SECRET_KEY") or secrets.token_hex(32),
    SQLALCHEMY_DATABASE_URI=os.getenv("DATABASE_URL", "sqlite:///hustle.db"),
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SECURE=production,
    SESSION_COOKIE_SAMESITE="Lax",
    PERMANENT_SESSION_LIFETIME=timedelta(days=21),
    MAX_CONTENT_LENGTH=128000,
)
db = SQLAlchemy(app)
Migrate(app, db)


@event.listens_for(Engine, "connect")
def enable_fk(conn, _):
    if isinstance(conn, sqlite3.Connection):
        conn.execute("PRAGMA foreign_keys=ON")


class User(db.Model):
    __tablename__ = "users"
    __table_args__ = {"sqlite_autoincrement": True}
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(190), unique=True, nullable=False)
    password = db.Column(db.String(256), nullable=False)
    recovery = db.Column(db.String(64))
    version = db.Column(db.Integer, default=1)
    prefs = db.Column(db.JSON, nullable=False)
    created = db.Column(db.DateTime, default=utc_now)


class Limit(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    ip = db.Column(db.String(64), index=True)
    stamp = db.Column(db.Integer, index=True)


def column(t):
    if t.startswith("@"):
        return db.Column(
            db.Integer, db.ForeignKey(t[1:] + ".id", ondelete="CASCADE"), index=True
        )
    return db.Column(
        {
            "date": db.Date,
            "number": db.Integer,
            "check": db.Boolean,
            "textarea": db.Text,
            "url": db.String(1500),
        }.get(t, db.String(255))
    )


def model(k, f):
    attrs = dict(
        __tablename__=k,
        id=db.Column(db.Integer, primary_key=True),
        owner=db.Column(
            db.Integer,
            db.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
            index=True,
        ),
        created=db.Column(db.DateTime, default=utc_now),
        updated=db.Column(db.DateTime, default=utc_now, onupdate=utc_now),
        completed=db.Column(db.Date),
    )
    if k in ["xp", "badges", "notifications", "categories"]:
        attrs["__table_args__"] = (db.UniqueConstraint("owner", "name"),)
    attrs.setdefault("__table_args__", ())
    attrs["__table_args__"] += ({"sqlite_autoincrement": True},)
    return type(
        k.title(), (db.Model,), {**attrs, **{n: column(t) for n, t in f.items()}}
    )


models = {k: model(k, f) for k, f in forms.items()}


def check(ok, msg="Check the fields and try again.", code=400):
    if not ok:
        abort(code, msg)


def query(k):
    check(k in models, "Unknown collection", 404)
    return models[k].query.filter_by(owner=g.user.id)


def row(k, i):
    return query(k).filter_by(id=i).first_or_404()


def add(k, **values):
    r = models[k](owner=g.user.id, **values)
    db.session.add(r)
    db.session.flush()
    return r


def encode(r):
    return {
        c.name: (v.isoformat() if isinstance(v, date) else v)
        for c in r.__table__.columns
        if c.name != "owner"
        for v in [getattr(r, c.name)]
    }


def state(**extra):
    result = dict(
        csrf=session.setdefault("csrf", secrets.token_hex(24)),
        roles=roles,
        stages=stages.split("|"),
        **extra,
    )
    if g.user:
        result.update(
            profile={**g.user.prefs, "email": g.user.email},
            forms=forms,
            required=required,
            data={
                k: [encode(r) for r in query(k).order_by(models[k].id)] for k in forms
            },
        )
    return result


def today():
    try:
        d = date.fromisoformat(request.headers.get("X-Day", ""))
    except ValueError:
        return date.today()
    return d if abs((d - date.today()).days) <= 1 else date.today()


@app.before_request
def guard():
    if not request.path.startswith("/api/"):
        return
    g.user = db.session.get(User, session["uid"]) if session.get("uid") else None
    if g.user and g.user.version != session.get("ver"):
        g.user = None
    if request.method != "GET":
        check(
            session.get("csrf")
            and secrets.compare_digest(
                session["csrf"], request.headers.get("X-CSRF", "")
            ),
            "Refresh this page to continue.",
            403,
        )
        g.body = request.get_json()
        check(isinstance(g.body, dict))
    if request.path not in [
        "/api/state",
        "/api/login",
        "/api/signup",
        "/api/reset",
        "/api/demo",
    ]:
        check(g.user, "Sign in to continue.", 401)


@app.after_request
def headers(resp):
    resp.headers.update(
        {
            "X-Content-Type-Options": "nosniff",
            "Referrer-Policy": "no-referrer",
            "Content-Security-Policy": "default-src 'self'; img-src 'self' https: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
        }
    )
    if request.path.startswith("/api/"):
        resp.headers["Cache-Control"] = "no-store"
    return resp


@app.errorhandler(Exception)
def error(e):
    db.session.rollback()
    if isinstance(e, HTTPException):
        return {"error": e.description}, e.code
    if isinstance(e, db.exc.IntegrityError):
        return {"error": "This item already exists."}, 409
    app.logger.error(type(e).__name__)
    return {"error": "Unable to save or load your data. Try again."}, 500


def seed():
    for (label, items), weight in zip(topics.items(), [30, 25, 20, 15, 10]):
        cat = add("categories", name=label, weight=weight)
        for name in items.split("|"):
            add("topics", category=cat.id, name=name, target=5 if label == "DSA" else 0)


def roadmap(role):
    if not query("roadmaps").filter_by(role=role).first():
        for i, name in enumerate(roles[role].split("|")):
            add("roadmaps", name=name, position=i + 1, role=role)


def digest(s):
    return hashlib.sha256(s.encode()).hexdigest()


def login(u):
    session.clear()
    session.permanent = True
    session.update(uid=u.id, ver=u.version)
    g.user = u


@app.get("/api/state")
def get_state():
    return state()


@app.post("/api/<action>")
def create(action):
    b = g.body
    if action == "logout":
        if g.user.prefs.get("demo"):
            db.session.delete(g.user)
            db.session.commit()
        session.clear()
        g.user = None
        return state()
    if action not in ["signup", "login", "reset", "demo"]:
        return mutate(action)
    now = int(time.time())
    Limit.query.filter(Limit.stamp < now - 300).delete()
    check(
        Limit.query.filter_by(ip=request.remote_addr).count() < 30,
        "Please retry in five minutes.",
        429,
    )
    db.session.add(Limit(ip=request.remote_addr, stamp=now))
    db.session.commit()
    demo = action == "demo"
    email = (
        secrets.token_hex(16) + "@demo.invalid"
        if demo
        else str(b.get("email", "")).lower().strip()
    )
    pw = secrets.token_hex(24) if demo else b.get("password", "")
    check(
        len(email) <= 190
        and re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email)
        and isinstance(pw, str)
        and len(pw) <= 256,
        "Enter a valid email and password.",
    )
    u = User.query.filter_by(email=email).first()
    if action == "login":
        check(
            u and check_password_hash(u.password, pw),
            "Incorrect email or password.",
            401,
        )
        login(u)
        return state()
    check(len(pw) >= 8, "Use at least 8 characters.")
    key = secrets.token_urlsafe(18)
    if action == "reset":
        check(
            u
            and secrets.compare_digest(
                u.recovery, digest(str(b.get("key", "")).strip())
            ),
            "Invalid email or recovery key.",
            403,
        )
        u.password = generate_password_hash(pw)
        u.recovery = digest(key)
        u.version += 1
        db.session.commit()
        login(u)
        return state(key=key)
    check(not u, "Email already registered.", 409)
    name = "Anshika Mishra" if demo else str(b.get("name", "")).strip()
    check(0 < len(name) <= 80, "Enter your name.")
    u = User(
        email=email,
        password=generate_password_hash(pw),
        recovery=digest(key),
        prefs=dict(
            name=name,
            demo=demo,
            ready=demo,
            roles=[next(iter(roles))],
            language="C++",
            hours=2,
            weekly=10,
            applications=5,
        ),
    )
    db.session.add(u)
    db.session.flush()
    login(u)
    seed()
    if demo:
        from demo import populate

        roadmap(next(iter(roles)))
        populate(add, query, today())
    db.session.commit()
    return state(**({} if demo else {"key": key})), 201


@app.route("/api/profile", methods=["PATCH", "DELETE"])
def profile():
    u = g.user
    b = g.body
    if request.method == "DELETE" or "password" in b:
        check(
            check_password_hash(u.password, str(b.get("current", ""))),
            "Current password is incorrect.",
            403,
        )
        if request.method == "DELETE":
            db.session.delete(u)
            db.session.commit()
            session.clear()
            g.user = None
            return state()
        check(
            isinstance(b["password"], str) and 8 <= len(b["password"]) <= 256,
            "Use 8–256 characters.",
        )
        u.password = generate_password_hash(b["password"])
        u.version += 1
        login(u)
    else:
        prefs = u.prefs.copy()
        for k, v in b.items():
            if k in [
                "name",
                "college",
                "degree",
                "year",
                "graduation",
                "experience",
                "language",
                "skills",
                "target",
                "picture",
                "preferred",
            ]:
                check(
                    isinstance(v, str) and len(v) < 1000 and (k != "name" or v.strip())
                )
                if k == "picture" and v:
                    check(v.startswith("https://"), "Use an HTTPS picture URL.")
            elif k in ["ready", "dark", "noGame", "quiet", "silent"]:
                check(type(v) == bool)
            elif k in ["hours", "weekly", "applications"]:
                check(type(v) == int and 0 <= v <= 1000)
            elif k in ["roles", "custom", "muted"]:
                check(
                    isinstance(v, list)
                    and len(v) <= 30
                    and all(isinstance(x, str) and 0 < len(x) <= 80 for x in v)
                )
                if k == "roles":
                    check(v and all(x in roles for x in v))
            else:
                continue
            prefs[k] = v
        u.prefs = prefs
        if prefs["ready"] and ("roles" in b or "ready" in b):
            for role in prefs["roles"]:
                roadmap(role)
    db.session.commit()
    return state()


@app.get("/api/<k>")
def listing(k):
    if k == "profile":
        return {"profile": state()["profile"]}
    if k in ["analytics", "achievements"]:
        return {
            "counts": {t: query(t).count() for t in forms},
            "xp": sum(x.points for x in query("xp")),
            "badges": [encode(x) for x in query("badges")],
        }
    q = query(k)
    model = models[k]
    if "q" in request.args and "name" in forms[k]:
        q = q.filter(model.name.contains(request.args["q"], autoescape=True))
    if "status" in request.args and "status" in forms[k]:
        q = q.filter_by(status=request.args["status"])
    page = max(1, request.args.get("page", 1, type=int))
    return {
        "total": q.count(),
        "items": [
            encode(r) for r in q.order_by(model.id).offset(50 * (page - 1)).limit(50)
        ],
    }


def parse(t, v):
    if v is None or v == "":
        return None
    if t.startswith("@") or t == "number":
        check(
            str(v).isdigit() and str(v).isascii() and len(str(v)) <= 9,
            "Enter a nonnegative whole number.",
        )
        return row(t[1:], int(v)).id if t.startswith("@") else int(v)
    if t == "check":
        check(type(v) == bool)
        return v
    check(isinstance(v, str))
    v = v.strip()
    check(len(v) <= dict(textarea=12000, url=1500).get(t, 255), "Field is too long.")
    if t == "stage":
        check(v in stages.split("|") + g.user.prefs.get("custom", []), "Invalid stage.")
    if "|" in t:
        check(v in t.split("|"))
    try:
        if t == "date":
            d = date.fromisoformat(v)
            check(1000 <= d.year < 9999)
            return d
        if t == "time":
            datetime.strptime(v, "%H:%M")
        if t == "url":
            check(
                urlparse(v).scheme in ("http", "https") and urlparse(v).hostname,
                "Enter a valid web address.",
            )
    except ValueError:
        abort(400, "Invalid date, time or link.")
    return v


@app.route("/api/<k>/<int:i>", methods=["GET", "PATCH", "DELETE"])
def mutate(k, i=None):
    check(
        k in forms and k not in ("history", "xp", "badges"),
        "Read only or unknown resource.",
        404,
    )
    r = row(k, i) if i else models[k](owner=g.user.id)
    if request.method == "GET":
        return encode(r)
    if k == "categories" and i and r.name in topics:
        check(
            request.method != "DELETE" and g.body.get("name", r.name) == r.name,
            "Default categories can only be reweighted.",
        )
    if request.method == "DELETE":
        db.session.delete(r)
        db.session.commit()
        return state()
    old = getattr(r, "status", None)
    for n, t in forms[k].items():
        if n in g.body:
            setattr(r, n, parse(t, g.body[n]))
    for n in required[k]:
        check(getattr(r, n) not in (None, ""), n + " is required.")
    if k == "practice":
        check(
            0 <= r.correct <= r.attempted and r.attempted > 0,
            "Correct answers must be within the attempted total.",
        )
    if k == "logs":
        check(r.minutes > 0, "Enter a positive duration.")
    if k == "applications" and r.status != "Wishlist" and not r.date:
        r.date = today()
    if k == "roadmaps":
        check(r.role in roles)
    done = (
        getattr(r, "done", False)
        or getattr(r, "status", None) in ["Done", "Solved", "Mastered"]
        or getattr(r, "outcome", None) in ["Completed", "Passed", "Failed"]
    )
    was = r.completed
    r.completed = (was or today()) if done else None
    db.session.add(r)
    db.session.flush()
    if k == "applications" and old != r.status:
        add(
            "history",
            application=r.id,
            name=r.status,
            date=(r.date if not i else None) or today(),
        )
    if k == "tasks" and done and not was and r.repeat in ["Daily", "Weekly"]:
        due = r.deadline + timedelta(days=1 if r.repeat == "Daily" else 7)
        token = "repeat-" + str(r.id)
        if not query("notifications").filter_by(name=token).first():
            add(
                "tasks",
                **{
                    n: getattr(r, n)
                    for n in forms[k]
                    if n not in ["deadline", "actual", "done"]
                },
                deadline=due,
            )
            add("notifications", name=token, status="Dismissed")
    if k == "interviews" and not i:
        a = row("applications", r.application)
        for task in [
            "Review " + a.role[:170] + " requirements",
            "Prepare a project example",
        ] + ["Practice " + s.strip() for s in (a.skills or "").split(",") if s.strip()]:
            add(
                "tasks",
                name=task[:255],
                deadline=r.deadline,
                interview=r.id,
                application=a.id,
                category=query("categories").filter_by(name="Interview").first().id,
            )
    if k == "interviews" and i:
        query("tasks").filter_by(interview=i).update(
            dict(application=r.application, deadline=r.deadline)
        )
    if k == "projects" and not i:
        for name in [
            "Research",
            "Planning",
            "UI design",
            "Frontend",
            "Backend",
            "Database integration",
            "Testing",
            "Deployment",
            "Documentation",
        ]:
            add("milestones", project=r.id, name=name, status="To do")
        for name in [
            "README completed",
            "Repository organized",
            "Screenshots added",
            "Live demo available",
            "Resume description prepared",
            "Interview explanation prepared",
        ]:
            add(
                "tasks",
                milestone=query("milestones")
                .filter_by(project=r.id, name="Documentation")
                .first()
                .id,
                name=name,
                deadline=r.deadline,
            )
    points = dict(
        problems=10,
        topics=20,
        applications=15,
        milestones=25,
        logs=5,
        tasks=20,
        interviews=50,
        roadmaps=20,
    ).get(k, 0)
    if k == "applications":
        done = r.status != "Wishlist"
    if k == "logs":
        done = r.focus
    token = f"{k}-{r.id}"
    if points and done and not query("xp").filter_by(name=token).first():
        add("xp", name=token, points=points, date=today())
    if k in [
        "applications",
        "problems",
        "projects",
        "logs",
        "interviews",
        "tasks",
        "topics",
        "milestones",
        "practice",
        "roadmaps",
    ]:
        awards()
    db.session.commit()
    return state(saved=r.id), 201 if not i else 200


def awards():
    apps = [a.status for a in query("applications") if a.status != "Wishlist"]
    solved = query("problems").filter(models["problems"].completed.isnot(None)).count()
    days = {r.date for t in ["logs", "practice"] for r in query(t)}
    days.update(
        r.completed
        for t in ["tasks", "topics", "problems", "milestones", "roadmaps"]
        for r in query(t)
        if r.completed
    )
    earned = {
        "First Step": apps,
        "Hello World": solved,
        "Consistency": any(
            all(d - timedelta(days=i) in days for i in range(7)) for d in days
        ),
        "Code Machine": solved >= 100,
        "Application Marathon": len(apps) >= 50,
        "Interview Unlocked": "Interview" in apps or query("interviews").first(),
        "Builder Mode": query("projects").filter_by(status="Done").first(),
        "Mission Accomplished": "Offer Received" in apps,
    }
    for label, yes in earned.items():
        if yes and not query("badges").filter_by(name=label).first():
            add("badges", name=label, date=today())


@app.get("/")
@app.get("/<path:path>")
def client(path=""):
    if path.startswith("api/"):
        abort(404)
    return send_from_directory(
        "frontend/dist", path if path.startswith("assets/") else "index.html"
    )


if __name__ == "__main__":
    app.run()
