# Simple Flask Todo App with User Authentication

A todo application built with Flask, HTML, CSS, and JavaScript with user authentication and persistent storage.

## Features

- User registration and login
- Session-based authentication
- Add new todos
- Mark todos as complete/incomplete
- Delete todos
- Responsive design
- Real-time updates
- Persistent data storage using SQLite
- User-specific todo lists

## Data Persistence

The application uses SQLite database (`todos.db`) to persist user and todo data. The database file is automatically created on first run and stored in the project root. All data is saved to disk and will persist between server restarts.

### Database Schema

**Users Table:**
- `id` - Primary key
- `username` - Unique username
- `password_hash` - SHA256 hashed password
- `created_at` - Timestamp of account creation

**Todos Table:**
- `id` - Primary key
- `user_id` - Foreign key to users table (enforces user-specific todos)
- `text` - Todo text content
- `completed` - Boolean completion status
- `created_at` - Timestamp of todo creation

## Setup

This project uses [uv](https://github.com/astral-sh/uv) for fast Python package management.

1. Install dependencies:
   ```bash
   uv sync
   ```

2. Run the application:
   ```bash
   uv run python main.py
   ```

3. Open your browser and navigate to:
   ```
   http://localhost:5000
   ```

## Usage

1. **First Time Users:**
   - Click "Register" to create a new account
   - Enter a username and password (minimum 6 characters)
   - Your account will be created and you'll be logged in automatically

2. **Returning Users:**
   - Enter your username and password
   - Click "Login" to access your todos

3. **Managing Todos:**
   - Type your todo in the input field and click "Add"
   - Click "Complete" to mark a todo as done
   - Click "Delete" to remove a todo
   - Click "Logout" when you're done

## Development

To add new dependencies:
```bash
uv add <package-name>
```

To run tests:
```bash
uv run pytest
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user (JSON: `{"username": "name", "password": "pass"}`)
- `POST /api/auth/login` - Login user (JSON: `{"username": "name", "password": "pass"}`)
- `POST /api/auth/logout` - Logout current user
- `GET /api/auth/me` - Get current logged-in user

### Todos (requires authentication)
- `GET /api/todos` - Get current user's todos
- `POST /api/todos` - Add a new todo (JSON body: `{"text": "todo text"}`)
- `DELETE /api/todos/<id>` - Delete a todo (only user's own todos)
- `PATCH /api/todos/<id>/toggle` - Toggle todo completion status (only user's own todos)

## Security Notes

- Passwords are hashed using SHA256 before storage
- Session-based authentication prevents unauthorized access
- Users can only access and modify their own todos
- All todo operations require active user session
