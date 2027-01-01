# Verification and implementation notes

Use the setup in README.md for all phases. The delivered migration consolidates the schema for a new installation. Tests were run against disposable SQLite databases, including the Alembic upgrade path. MySQL SQL was generated with the MySQL dialect. MySQL Server, Docker Compose and Windows were not available for runtime tests in the build environment.

| Phase | Implementation and data | Verification | Remaining scope |
|---|---|---|---|
| 1 | app.py, catalog.py, account.jsx, main.jsx, ui.jsx, home.jsx, applications.jsx and style.css. Accounts, authentication limits, profile preferences, stage history, follow-ups and application records | Signup, recovery, invalid CSRF, session isolation, deletion, Quick Add, stage selector, board, cards, reload and login passed | Browser drag gestures and assistive technology need manual checks |
| 2 | prep.jsx and stats.js. Categories, topics, problems, milestones, projects, logs and aptitude practice | Problem entry and revision, milestone updates and cascade deletion, invalid aptitude data, accuracy and zero denominators passed | Attempts are stored as a count on a problem. Practice accuracy and topic completion are independent |
| 3 | Calendar.jsx, Analytics.jsx and productivity.jsx. Interview rounds, questions, tasks, custom events, reflections and notifications | Calendar synchronization, recurrence and a phone-width task entry passed | Long-running timer behavior and every calendar gesture were not tested |
| 4 | demo.py, account.jsx, home.jsx, prep.jsx and productivity.jsx. Roadmaps, badges, XP and preferences | Isolated demo, multiple templates, duplicate XP, weighted score and dark mode passed | Insights are limited to the displayed rules. Role templates are predefined, and experience and skills do not automatically reschedule them |
| 5 | migrations, schema.sql, Dockerfile, compose.yaml, launch.py, Start-Windows.bat, tests and docs | Vite build, SQLite upgrades, seven Python tests, two Node tests and Chromium journeys passed | Test live MySQL, Windows, HTTPS deployment, accessibility and load before rollout |

## Repeat checks

From the root with Python dependencies installed, run python -m pytest -q. This uses a separate in-memory SQLite database. Run npm ci and npm test inside frontend. To test the browser, install Playwright and its Chromium binary in the virtual environment.

```sh
python -m pip install playwright
python -m playwright install chromium
```

Start a local server on port 5000 with an empty disposable database, for example by setting DATABASE_URL=sqlite:///qa.db and running python launch.py. Run python browser_check.py in a second terminal. It creates a unique test account. Use only local test data. Set CHROME to use a specific Chromium executable. The smoke test visits the 12 desktop destinations and five mobile layouts at 390 × 844, checks page errors and exercises interactive workflows. A full visual or security audit was not performed.

## Operational limits

The client reloads the account snapshot after writes. Avoid simultaneous edits in multiple tabs. Lists have a paginated API but the dashboard is intended for individual student-sized histories. Refresh after midnight to update the client day. Timers run while the planner is mounted. Tasks repeat on completion. Reminder history is generated from current rows within a seven-day window on each side of today. Abandoned demo accounts remain in the database unless explicitly logged out. Remote images are URL references. There are no uploads, email, push notifications, third-party calendar synchronization or AI services. Use built-in export before deleting records. A server-side data import tool is not included.
