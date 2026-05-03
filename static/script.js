document.addEventListener('DOMContentLoaded', () => {
    const authContainer = document.getElementById('auth-container');
    const appContainer = document.getElementById('app-container');
    const authForm = document.getElementById('auth-form');
    const authTitle = document.getElementById('auth-title');
    const authSubmit = document.getElementById('auth-submit');
    const authToggleBtn = document.getElementById('auth-toggle-btn');
    const authSwitchText = document.getElementById('auth-switch-text');
    const usernameDisplay = document.getElementById('username-display');
    const logoutBtn = document.getElementById('logout-btn');
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');

    let isRegisterMode = false;

    checkAuth();

    authToggleBtn.addEventListener('click', () => {
        isRegisterMode = !isRegisterMode;
        authTitle.textContent = isRegisterMode ? 'Register' : 'Login';
        authSubmit.textContent = isRegisterMode ? 'Register' : 'Login';
        authSwitchText.textContent = isRegisterMode ? 'Already have an account?' : "Don't have an account?";
        authToggleBtn.textContent = isRegisterMode ? 'Login' : 'Register';
        authForm.reset();
        clearError();
    });

    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('auth-username').value.trim();
        const password = document.getElementById('auth-password').value;
        
        if (isRegisterMode) {
            await register(username, password);
        } else {
            await login(username, password);
        }
    });

    logoutBtn.addEventListener('click', logout);

    todoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        
        if (text) {
            await addTodo(text);
            todoInput.value = '';
        }
    });

    async function checkAuth() {
        try {
            const response = await fetch('/api/auth/me');
            if (response.ok) {
                const user = await response.json();
                showApp(user);
            } else {
                showAuth();
            }
        } catch (error) {
            showAuth();
        }
    }

    function showAuth() {
        authContainer.style.display = 'flex';
        appContainer.style.display = 'none';
    }

    function showApp(user) {
        authContainer.style.display = 'none';
        appContainer.style.display = 'block';
        usernameDisplay.textContent = user.username;
        loadTodos();
    }

    async function register(username, password) {
        clearError();
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                showApp(data);
            } else {
                showError(data.error || 'Registration failed');
            }
        } catch (error) {
            showError('Network error. Please try again.');
        }
    }

    async function login(username, password) {
        clearError();
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                showApp(data);
            } else {
                showError(data.error || 'Login failed');
            }
        } catch (error) {
            showError('Network error. Please try again.');
        }
    }

    async function logout() {
        try {
            await fetch('/api/auth/logout', {
                method: 'POST'
            });
            showAuth();
            authForm.reset();
        } catch (error) {
            console.error('Error logging out:', error);
        }
    }

    async function loadTodos() {
        try {
            const response = await fetch('/api/todos');
            
            if (response.ok) {
                const todos = await response.json();
                renderTodos(todos);
            } else if (response.status === 401) {
                showAuth();
            }
        } catch (error) {
            console.error('Error loading todos:', error);
        }
    }

    async function addTodo(text) {
        try {
            const response = await fetch('/api/todos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ text })
            });
            
            if (response.ok) {
                loadTodos();
            } else if (response.status === 401) {
                showAuth();
            }
        } catch (error) {
            console.error('Error adding todo:', error);
        }
    }

    async function deleteTodo(id) {
        try {
            const response = await fetch(`/api/todos/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                loadTodos();
            } else if (response.status === 401) {
                showAuth();
            }
        } catch (error) {
            console.error('Error deleting todo:', error);
        }
    }

    async function toggleTodo(id) {
        try {
            const response = await fetch(`/api/todos/${id}/toggle`, {
                method: 'PATCH'
            });
            
            if (response.ok) {
                loadTodos();
            } else if (response.status === 401) {
                showAuth();
            }
        } catch (error) {
            console.error('Error toggling todo:', error);
        }
    }

    function renderTodos(todos) {
        todoList.innerHTML = '';

        if (todos.length === 0) {
            todoList.innerHTML = '<li class="empty-message">No todos yet. Add one above!</li>';
            return;
        }

        todos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <div class="todo-actions">
                    <button class="toggle-btn" onclick="window.toggleTodo(${todo.id})">
                        ${todo.completed ? 'Undo' : 'Complete'}
                    </button>
                    <button class="delete-btn" onclick="window.deleteTodo(${todo.id})">
                        Delete
                    </button>
                </div>
            `;
            
            todoList.appendChild(li);
        });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function showError(message) {
        clearError();
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.textContent = message;
        authForm.parentNode.insertBefore(errorDiv, authForm);
    }

    function clearError() {
        const existingError = authForm.parentNode.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
    }

    window.deleteTodo = deleteTodo;
    window.toggleTodo = toggleTodo;
});
