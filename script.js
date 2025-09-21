const STORAGE_KEY = 'todo-tasks-v1';

const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const listEl = document.getElementById('todo-list');
const countEl = document.getElementById('count');
const emptyEl = document.getElementById('empty');
const clearDoneBtn = document.getElementById('clear-done');
const clearAllBtn = document.getElementById('clear-all');

let tasks = [];

function loadTasks(){
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        tasks = raw ? JSON.parse(raw) : [];
    } catch {
        tasks = [];
    }
}

function saveTasks(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createTaskElement(task){
    const li = document.createElement('li');
    li.className = 'item';
    li.dataset.id = task.id;

    const label = document.createElement('label');
    label.className = 'checkbox';
    label.setAttribute('aria-labelledby', `title-${task.id}`);

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!task.completed;

    const title = document.createElement('span');
    title.id = `title-${task.id}`;
    title.className = 'title' + (task.completed ? ' completed' : '');
    title.textContent = task.title;

    const meta = document.createElement('div');
    meta.className = 'meta';
    meta.textContent = new Date(task.createdAt).toLocaleString();

    label.appendChild(checkbox);
    label.appendChild(title);

    const rightWrap = document.createElement('div');
    rightWrap.style.display = 'flex';
    rightWrap.style.flexDirection = 'column';
    rightWrap.style.alignItems = 'flex-end';
    rightWrap.style.gap = '6px';
    rightWrap.appendChild(meta);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.type = 'button';
    deleteBtn.textContent = 'Видалити';

    rightWrap.appendChild(deleteBtn);

    li.appendChild(label);
    li.appendChild(rightWrap);

    checkbox.addEventListener('change', () => {
        task.completed = checkbox.checked;
        title.classList.toggle('completed', task.completed);
        saveTasks();
        renderCount();
    });

    deleteBtn.addEventListener('click', () => {
        tasks = tasks.filter(t => t.id !== task.id);
        saveTasks();
        render();
    });

    return li;
}

function render(){
    listEl.innerHTML = '';
    emptyEl.style.display = tasks.length === 0 ? 'block' : 'none';

    tasks.forEach(task => {
        listEl.appendChild(createTaskElement(task));
    });

    renderCount();
    saveTasks();
}

function renderCount(){
    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    const remaining = total - done;
    let text = '';
    if(total === 0) text = '0 завдань';
    else if(remaining === 0) text = `${total} завдань – усе виконано`;
    else if(remaining === 1 
        || remaining === 2 
        || remaining === 3 
        || remaining === 4) text = `${remaining} завдання залишилося`;
    else text = `${remaining} завдань залишилося`;
    countEl.textContent = text;
}

function addTask(title){
    const trimmed = title.trim();
    if(!trimmed) return false;
    const task = {
        id: cryptoRandomId(),
        title: trimmed,
        completed: false,
        createdAt: new Date().toISOString()
    };
    tasks.unshift(task);
    saveTasks();
    render();
    return true;
}

function cryptoRandomId(){
    if(window.crypto && window.crypto.randomUUID){
        return window.crypto.randomUUID();
    }
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,9);
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    if(addTask(input.value)){
        input.value = '';
        input.focus();
    }
});

clearDoneBtn.addEventListener('click', () => {
    if(tasks.some(t => t.completed) && confirm('Видалити всі виконані завдання?')){
        tasks = tasks.filter(t => !t.completed);
        saveTasks();
        render();
    }
});

clearAllBtn.addEventListener('click', () => {
    if(tasks.length > 0 && confirm('Видалити всі завдання? Це назавжди.')){
        tasks = [];
        saveTasks();
        render();
    }
});

(function init(){
    loadTasks();
    render();
    input.focus();
    window.addEventListener('storage', (e) => {
        if(e.key === STORAGE_KEY){
        loadTasks();
        render();
        }
    });
})();
