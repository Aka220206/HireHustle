# Same-origin JSON API

Start with GET /api/state. Keep the session cookie and copy the csrf string into X-CSRF on each write, including signup, login, reset and logout. Send Content-Type application/json and a JSON object even on DELETE. Replace the token after a session change. Optional X-Day accepts YYYY-MM-DD within one day of the server date for local calendar actions.

## Accounts

| Method | Path under /api | Body or response |
|---|---|---|
| GET | state | csrf, roles, stages. Signed-in sessions also receive profile, forms, required, data |
| POST | signup | name, email, password (8–256 characters). Save the returned key privately |
| POST | login | email, password |
| POST | reset | email, key, password. Rotates the recovery key and invalidates old sessions |
| POST | demo | {} creates a separate seeded account |
| POST | logout | {} clears session and deletes the current demo |
| GET | profile | profile |
| PATCH | profile | partial preferences or current and password for password change |
| DELETE | profile | current (password) permanently removes this account |
| GET | analytics or achievements | collection counts, total XP and badges. Client computes time windows from data |

## Records

Use GET /api/{collection}?page=1&q=term&status=Applied for 50 rows per page. Search matches name where present. Status applies to stage-bearing records. POST to the collection creates a row. GET, PATCH and DELETE by /api/{collection}/{integer_id}. Writes return the latest state with saved for a creation or update. Avoid concurrent writes from several tabs, which can show stale data until reload.

Writable collections include applications, followups, interviews, questions, categories, topics, problems, projects, milestones, practice, logs, tasks, events, reflections, notifications and roadmaps. The server maintains history, badges and xp. These are available in state or by listing. Calendar entries are projections of deadlines, revisions and custom events. Edit the linked source row. No file uploads are accepted. Use web URLs for logos, resources and profile pictures.

The authenticated forms object maps each collection to its field names and types. A pipe separates choice labels, @ marks the referenced collection, stage includes profile.custom options and check is boolean. Dates are YYYY-MM-DD, times HH:MM and durations are integer minutes. The required map lists mandatory fields. The server checks each linked record against the session owner. Default categories are protected against deletion and renaming. Delete cascades include linked tasks, practice and study records. Lifetime XP and badges remain until account deletion.

Example browser console transaction on your own signed-in local installation

```js
const state = await fetch('/api/state').then(r => r.json())
const result = await fetch('/api/applications', {
  method: 'POST',
  headers: {'Content-Type':'application/json','X-CSRF':state.csrf},
  body: JSON.stringify({name:'Example Co',role:'Backend intern',status:'Applied'})
})
console.log(result.status, (await result.json()).saved)
```

Successful reads and updates normally return 200. New rows return 201. Error objects include error. Typical statuses include 400 invalid input, 401 session required, 403 CSRF or credential check, 404 missing or private row, 409 duplicate, 413 request over 128 KB and 429 rate limit. The account endpoints share a 30-attempt per five minute IP limit.
