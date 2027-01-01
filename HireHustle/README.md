# HireHustle

A student workspace for applications, interview schedules and preparation. The React production build is included. Flask serves the UI and JSON API on the same origin. No paid APIs or external logins are required.

## Run on Windows

1. Extract the whole ZIP to a folder you can write to.
2. Install Python 3.12 with the Python launcher and pip. Double-click Start-Windows.bat. The first run needs internet access for Python dependencies. You do not need Node for this path.
3. Keep the terminal open. The browser opens http://127.0.0.1:5000. If it doesn't, open that address manually. Use Ctrl+C to stop the local server.
4. Try **Explore Demo** for a disposable sample account. Use **Exit demo** before creating your account. **Start Your Hustle** creates an empty personal workspace with starter topics. Save the recovery key somewhere private. A password reset requires this key and generates a new one.

## Manual local setup

Use a fresh Python 3.12 environment in this folder. On Windows replace python3 with py -3.12 and use .venv\\Scripts\\activate.bat in Command Prompt in place of the source command.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python launch.py
```

The launcher generates a local .env signing key once, upgrades the database and opens a browser. SQLite lives in instance/hustle.db. Preserve both .env and instance when upgrading. Keep the database, exports, credentials and recovery keys private. The local server only binds to loopback. Use a dedicated database per installation. An account created with SQLite will not automatically move to MySQL.

## MySQL 8.4 with Docker Compose

Install Docker with Compose. Copy .env.example to .env on a fresh setup. If .env already exists, preserve its key and add the missing variables. For SECRET_KEY, MYSQL_PASSWORD and MYSQL_ROOT_PASSWORD generate three different random hex strings using the command below three times. The Compose connection string expects URL-safe values.

```sh
python -c "import secrets; print(secrets.token_hex(32))"
docker compose up --build
```

Open http://127.0.0.1:8000. Compose builds the client, waits for the database, runs migrations and starts Gunicorn. Use docker compose stop to stop and docker compose start to resume. The named volume preserves data. Database initialization credentials apply on first creation.

For an existing empty MySQL database, set DATABASE_URL using the pattern in .env.example, with a dedicated account and URL-encoded password. Use utf8mb4 and InnoDB. Run python -m flask db upgrade. Do not import schema.sql in addition to migrations. It is the offline MySQL rendering of the baseline for review. Back up any existing database before migration.

## Deployment

Use the Compose web service behind an HTTPS reverse proxy on the same host. Keep database ports private. Set PRODUCTION=1 for secure cookies, then recreate the web container. Set a unique signing key per installation. Forward / and /api paths unchanged. Configure trusted proxy and per-client rate limits for your hosting environment. Without proxy configuration, users behind one address can share the application authentication limit. Use secret management, database backups and staging tests before opening registration. Do not use launch.py as a public server. No public deployment is included.

## Developer workflow

For API development activate the environment and run python -m flask db upgrade then python app.py. Set a stable SECRET_KEY in .env for sessions to survive process restarts. For UI development use Node 24 in a second terminal.

```sh
cd frontend
npm ci
npm run dev
```

Vite proxies /api to port 5000. Run npm run build to regenerate frontend/dist before launching Flask alone. Calendar and Analytics load as separate chunks. See PLAN.md for architecture, API.md for contracts and TESTING.md for phase results.

## Working with your data

- Open the company name to see history, follow-ups and interview rounds. Change a stage by dragging its board handle or choosing a value in the stage menu. Use Edit and Archived to hide inactive records. Custom stages are additive. Built-in analytics rely on the original stage names.
- In My Preparation, expand a topic to add a problem, practice session or subtask. DSA defaults to C++. Edit a problem to set a review date. The due queue offers a seven-day shortcut. Record a practice interval only once. The hours metric sums study logs, problem time, aptitude time and actual minutes of completed tasks.
- Edit a project milestone using its name. Its checkbox sets completion. The Documentation milestone contains the portfolio checklist. The project status is manually editable, independent of the milestone percentage.
- Add a company before scheduling an interview. Opening an interview reveals its editable preparation tasks. More details includes outcome and journal fields. Calendar changes use the linked source. Dates and times are local wall time.
- Profile controls goals, role templates and preferred language. Edit a roadmap position to reorder stages. Additional roles keep their own progress. Settings controls category weights, reminders, theme, gamification and JSON export. A custom category needs a positive weight to contribute to the score.
- The activity streak counts consecutive active days ending today or yesterday. One level costs 200 XP, up to level six. A reward stays earned after reopening or removing a record. Gamification settings hide rewards while preserving progress. The weighted score tracks practice only.
