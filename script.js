document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoInput = document.getElementById('todo-input');
    const addTodoBtn = document.getElementById('add-todo');
    const todoList = document.getElementById('todo-list');
    const taskCount = document.getElementById('task-count');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const filterAllBtn = document.getElementById('filter-all');
    const filterActiveBtn = document.getElementById('filter-active');
    const filterCompletedBtn = document.getElementById('filter-completed');
    
    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // Initialize
    renderTodos();
    updateTaskCount();
    setActiveFilterButton();

    // Event Listeners
    addTodoBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });
    clearCompletedBtn.addEventListener('click', clearCompleted);
    filterAllBtn.addEventListener('click', () => setFilter('all'));
    filterActiveBtn.addEventListener('click', () => setFilter('active'));
    filterCompletedBtn.addEventListener('click', () => setFilter('completed'));
   
    // Functions
    function addTodo() {
        const text = todoInput.value.trim();
        if (text) {
            const newTodo = {
                id: Date.now(),
                text,
                completed: false
            };
            todos.push(newTodo);
            saveTodos();
            renderTodos();
            updateTaskCount();
            todoInput.value = '';
            todoInput.focus();
        }
    }

    function renderTodos() {
        todoList.innerHTML = '';

        const filteredTodos = todos.filter(todo => {
            if (currentFilter === 'active') return !todo.completed;
            if (currentFilter === 'completed') return todo.completed;
            return true;
        });

        // Show empty message if there are no tasks
        if (filteredTodos.length === 0) {
            const emptyMessage = document.createElement('li');
            
            let message;
            switch(currentFilter) {
                case 'all':
                    message = 'No tasks yet. Add one above!';
                    break;
                case 'active':
                    message = 'No active tasks!';
                    break;
                case 'completed':
                    message = 'No completed tasks!';
                    break;
                default:
                    message = 'No tasks found';
                    break;
            }
            
            emptyMessage.textContent = message;
            emptyMessage.classList.add('empty-message');
            todoList.appendChild(emptyMessage);
            return;
        }

        filteredTodos.forEach(todo => {
            const todoItem = document.createElement('li');
            todoItem.classList.add('todo-item');
            if (todo.completed) {
                todoItem.classList.add('completed');
              }

            todoItem.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                <span class="todo-text">${todo.text}</span>
                <button class="delete-todo">×</button>
            `;

            const checkbox = todoItem.querySelector('.todo-checkbox');
            const deleteBtn = todoItem.querySelector('.delete-todo');

            checkbox.addEventListener('change', () => toggleComplete(todo.id));
            deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

            todoList.appendChild(todoItem);
        });
    }

    function toggleComplete(id) {
        todos = todos.map(todo => 
            todo.id === id ? { ...todo, completed: !todo.completed } : todo
        );
        saveTodos();
        renderTodos();
        updateTaskCount();
    }

    function deleteTodo(id) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
        updateTaskCount();
    }

    function clearCompleted() {
        todos = todos.filter(todo => !todo.completed);
        saveTodos();
        renderTodos();
        updateTaskCount();
    }

    function updateTaskCount() {
        const activeCount = todos.filter(todo => !todo.completed).length;
        taskCount.textContent = `${activeCount} ${activeCount === 1 ? 'task' : 'tasks'} remaining`;
    }

    function setFilter(filter) {
        currentFilter = filter;
        renderTodos();
        setActiveFilterButton();
    }

    function setActiveFilterButton() {
        [filterAllBtn, filterActiveBtn, filterCompletedBtn].forEach(btn => {
            btn.classList.remove('active');
        });

        if (currentFilter === 'all') filterAllBtn.classList.add('active');
        if (currentFilter === 'active') filterActiveBtn.classList.add('active');
        if (currentFilter === 'completed') filterCompletedBtn.classList.add('active');
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }
});