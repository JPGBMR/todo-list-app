let todos = [];

const form = document.getElementById('todo-form');
const titleInput = document.getElementById('title-input');
const descriptionInput = document.getElementById('description-input');
const todoList = document.getElementById('todo-list');
const filterButtons = document.querySelectorAll('.filter-btn');

let currentFilter = 'all';

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function loadTodos() {
    const saved = localStorage.getItem('todos');
    if (saved) {
        todos = JSON.parse(saved);
    }
}

function renderTodos(filter = 'all') {
    todoList.innerHTML = '';
    
    let filteredTodos = todos;
    if (filter === 'pending') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (filter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }

    if (filteredTodos.length === 0) {
        const emptyState = document.createElement('li');
        emptyState.className = 'empty-state';
        emptyState.textContent = filter === 'all' 
            ? 'No tasks yet. Add one above!' 
            : `No ${filter} tasks found.`;
        todoList.appendChild(emptyState);
        return;
    }

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `task-item ${todo.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${todo.completed ? 'checked' : ''} data-id="${todo.id}">
            <div class="task-content">
                <h3 class="task-title">${escapeHtml(todo.title)}</h3>
                ${todo.description ? `<p class="task-description">${escapeHtml(todo.description)}</p>` : ''}
            </div>
            <div class="task-actions">
                <button class="edit-btn" data-id="${todo.id}">Edit</button>
                <button class="delete-btn" data-id="${todo.id}">Delete</button>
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

function addTodo() {
    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!title) return;

    const todo = {
        id: Date.now(),
        title,
        description,
        completed: false,
        createdAt: new Date().toISOString()
    };

    todos.unshift(todo);
    saveTodos();
    renderTodos(currentFilter);

    titleInput.value = '';
    descriptionInput.value = '';
    titleInput.focus();
}

function toggleComplete(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos(currentFilter);
    }
}

function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    saveTodos();
    renderTodos(currentFilter);
}

function editTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    const newTitle = prompt('Edit task title:', todo.title);
    if (newTitle === null) return;
    
    const newDescription = prompt('Edit task description:', todo.description);
    
    todo.title = newTitle.trim() || todo.title;
    todo.description = newDescription !== null ? newDescription.trim() : todo.description;
    
    saveTodos();
    renderTodos(currentFilter);
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    addTodo();
});

todoList.addEventListener('click', (e) => {
    const id = parseInt(e.target.dataset.id);
    
    if (e.target.classList.contains('task-checkbox')) {
        toggleComplete(id);
    } else if (e.target.classList.contains('edit-btn')) {
        editTodo(id);
    } else if (e.target.classList.contains('delete-btn')) {
        deleteTodo(id);
    }
});

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTodos(currentFilter);
    });
});

loadTodos();
renderTodos('all');