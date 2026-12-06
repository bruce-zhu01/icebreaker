# Icebreaker — Course Management System

A two-role course management web app.

- **Admins** sign in to a dedicated portal with two menus — **User management** and **Course management**. They manage admin/student accounts, publish courses, and maintain each course's weekly schedule slots.
- **Students** sign in to a separate portal, search the catalog by course code, name, or semester, and view course details with instructor and weekly class times.

There is no enrollment or file upload in this iteration.

## Stack

| Layer    | Technology                                   |
| -------- | -------------------------------------------- |
| Frontend | React 19 + Vite 7, React Router 7, plain CSS |
| Backend  | FastAPI, SQLAlchemy 2, PyMySQL, PyJWT        |
| Database | MySQL 8+/9 (local Homebrew server)           |

## Project structure

```
icebreaker/
├── database/
│   ├── schema.sql            # database + users, courses, schedules
│   ├── seed.sql              # demo admin/student accounts and CS101
│   └── create_app_user.sql   # least-privilege app account
├── backend/
│   ├── app/                  # FastAPI application
│   │   ├── main.py, config.py, database.py
│   │   ├── models.py, schemas.py, security.py, deps.py
│   │   └── routers/          # auth, users, admin_courses, schedules, courses
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/client.js
    │   ├── auth/             # AuthContext, RequireRole
    │   ├── components/       # AppHeader, CourseForm, UserForm, ScheduleForm, ScheduleTable, Alert
    │   └── pages/            # Landing, Login, admin pages, student pages
    └── vite.config.js        # /api proxy → 127.0.0.1:8000
```

## Demo accounts

| Portal  | User ID    | Password    |
| ------- | ---------- | ----------- |
| Admin   | `admin`    | `admin`     |
| Student | `student1` | `Demo1234!` |

> `admin` / `admin` is a demo credential. Change it from **User management → Edit** after the first sign-in.

## Setup

Prerequisites: Node 20+, Python 3.12+ (verified on 3.14), uv, and a running local MySQL server.

### 1. Database

```bash
cd /Users/bruce/Documents/ai_workspace/icebreaker

# Local Homebrew MySQL default: passwordless root over the Unix socket.
# DESTRUCTIVE: drop and recreate the demo database.
mysql -u root -e "DROP DATABASE IF EXISTS icebreaker;"
mysql -u root < database/schema.sql
mysql -u root < database/create_app_user.sql
mysql -u root < database/seed.sql

mysql -u root -e "USE icebreaker; SELECT id, username, role FROM users;"
```

`CREATE TABLE IF NOT EXISTS` will not migrate earlier schemas; dropping the database is required when the schema changes.

The application uses `icebreaker_app` / `icebreaker_dev_pw` with DML-only rights on the `icebreaker` database. Change that password in both `database/create_app_user.sql` and `backend/.env` before using this anywhere but a local demo.

### 2. Backend

```bash
cd backend
cp .env.example .env

# Required: set a random JWT secret (replace the placeholder in .env).
python3 -c "import secrets; print(secrets.token_urlsafe(48))"

uv venv --python 3.14 .venv
source .venv/bin/activate
uv pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API docs: <http://127.0.0.1:8000/docs> · health: <http://127.0.0.1:8000/api/health>

The backend connects through the MySQL Unix socket (`DB_SOCKET=/tmp/mysql.sock`). Confirm the path with:

```bash
mysql -u root -e "SHOW VARIABLES LIKE 'socket';"
```

Using the socket avoids PyMySQL needing the `cryptography` package for MySQL 8+/9 `caching_sha2_password` authentication. If you switch to TCP, install `cryptography` or authentication will fail.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. The Vite dev server proxies `/api` to `http://127.0.0.1:8000`.

## API overview

| Method | Path                                      | Access        | Purpose                                       |
| ------ | ----------------------------------------- | ------------- | --------------------------------------------- |
| GET    | `/api/health`                             | public        | Health check                                  |
| POST   | `/api/auth/admin/login`                   | public        | Admin login (rejects non-admins)              |
| POST   | `/api/auth/student/login`                 | public        | Student login (rejects non-students)          |
| GET    | `/api/auth/me`                            | authenticated | Current user                                  |
| GET    | `/api/admin/users`                        | admin         | List users                                    |
| POST   | `/api/admin/users`                        | admin         | Create user                                   |
| GET    | `/api/admin/users/{id}`                   | admin         | User detail                                   |
| PUT    | `/api/admin/users/{id}`                   | admin         | Update user (optional password reset)         |
| DELETE | `/api/admin/users/{id}`                   | admin         | Delete user                                   |
| GET    | `/api/admin/courses`                      | admin         | List all courses with schedules               |
| POST   | `/api/admin/courses`                      | admin         | Create course (unique code + semester)        |
| GET    | `/api/admin/courses/{id}`                 | admin         | Course detail with schedules                  |
| PUT    | `/api/admin/courses/{id}`                 | admin         | Update course                                 |
| DELETE | `/api/admin/courses/{id}`                 | admin         | Delete course (schedules cascade)             |
| POST   | `/api/admin/courses/{id}/schedules`       | admin         | Add weekly slot (no overlaps)                 |
| PUT    | `/api/admin/courses/{id}/schedules/{sid}` | admin         | Update slot                                   |
| DELETE | `/api/admin/courses/{id}/schedules/{sid}` | admin         | Delete slot                                   |
| GET    | `/api/courses`                            | student       | Search (`q`, `semester`, `page`, `page_size`) |
| GET    | `/api/courses/{id}`                       | student       | Course detail with schedules                  |

Auth is JWT bearer (`HS256`, 8-hour expiry). Passwords are stored as PBKDF2-HMAC-SHA256 hashes. Admin endpoints require an admin JWT; student endpoints require a student JWT and are read-only.

### User management protections

- Usernames are unique (case-insensitive under MySQL's collation).
- The last admin cannot be deleted or demoted to student.
- An admin cannot delete their own account or change their own role.
- Password resets are optional on edit; leave blank to keep the current password.

### Validation rules

- Course codes are normalized to uppercase and unique per semester (`course_code`, `semester`).
- `instructor` is optional free text (max 100 characters); students see "Taught by …" or "Instructor not listed".
- `day_of_week` is 1–7 (Monday–Sunday).
- A slot requires `end_time > start_time`; overlapping slots for the same course return `409`.
- Student access is global; there is no enrollment table.

## Useful commands

```bash
# Backend syntax/import check
cd backend && source .venv/bin/activate
python -c "import app.main"

# Frontend production build
cd frontend && npm run build

# Re-apply demo seed (does not overwrite existing users/courses)
mysql -u root < database/seed.sql
```

## Notes

- JWTs are kept in `localStorage` for demo simplicity; there is no server-side revocation or refresh token. Use HttpOnly cookies and token revocation for production.
- Rotate `JWT_SECRET` whenever the database is rebuilt, so tokens issued for the previous dataset cannot authenticate against the new one.
- A password reset does not revoke already-issued tokens.
- There is no automated test suite yet; verification is via the API and the browser flow.
- The Vite proxy targets `127.0.0.1` deliberately (Node may resolve `localhost` to IPv6 while uvicorn binds IPv4).
