import { format } from 'date-fns';
import { saveProjects, loadProjects, getDefaultProject } from './storage';
import Project from './project';
import Todo from './todo';

// State
let projects = [];
let currentProjectId = null;

// DOM elements
const projectListEl = document.getElementById('project-list');
const projectTitleEl = document.getElementById('project-title');
const todoListEl = document.getElementById('todo-list');
const newProjectBtn = document.getElementById('new-project-btn');
const newTodoBtn = document.getElementById('new-todo-btn');
const todoModal = document.getElementById('todo-modal');
const projectModal = document.getElementById('project-modal');
const modalTitle = document.getElementById('modal-title');
const todoForm = document.querySelector('#todo-modal form');
const projectForm = document.querySelector('#project-modal form');
const cancelModal = document.getElementById('cancel-modal');
const cancelProjectModal = document.getElementById('cancel-project-modal');

// Initialize
export function init() {
  // Load from storage or create default project
  projects = loadProjects();
  if (projects.length === 0) {
    projects = [getDefaultProject()];
    saveProjects(projects);
  }
  currentProjectId = projects[0].id;

  renderProjects();
  renderTodos();

  // Event listeners
  newProjectBtn.addEventListener('click', () => projectModal.showModal());
  newTodoBtn.addEventListener('click', () => openTodoModal());
  cancelModal.addEventListener('click', () => todoModal.close());
  cancelProjectModal.addEventListener('click', () => projectModal.close());

  todoForm.addEventListener('submit', handleTodoSubmit);
  projectForm.addEventListener('submit', handleProjectSubmit);
}

// Render project list in sidebar
function renderProjects() {
  projectListEl.innerHTML = '';
  projects.forEach(project => {
    const li = document.createElement('li');
    li.textContent = project.name;
    li.dataset.projectId = project.id;
    if (project.id === currentProjectId) {
      li.classList.add('active');
    }
    li.addEventListener('click', () => switchProject(project.id));
    projectListEl.appendChild(li);
  });
}

// Switch current project
function switchProject(projectId) {
  currentProjectId = projectId;
  renderProjects();
  renderTodos();
}

// Render todos for current project
function renderTodos() {
  const project = projects.find(p => p.id === currentProjectId);
  if (!project) return;

  projectTitleEl.textContent = project.name;
  todoListEl.innerHTML = '';

  project.todos.forEach(todo => {
    const todoCard = document.createElement('div');
    todoCard.className = `todo-card priority-${todo.priority}`;
    if (todo.completed) todoCard.classList.add('completed');

    const title = document.createElement('h3');
    title.textContent = todo.title;

    const dueDate = document.createElement('p');
    dueDate.textContent = todo.dueDate ? format(new Date(todo.dueDate), 'PPP') : 'No due date';

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openTodoModal(todo);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTodo(todo.id);
    });

    const toggleBtn = document.createElement('button');
    toggleBtn.textContent = todo.completed ? 'Undo' : 'Complete';
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleTodoCompleted(todo.id);
    });

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    actions.appendChild(toggleBtn);

    todoCard.appendChild(title);
    todoCard.appendChild(dueDate);
    todoCard.appendChild(actions);

    // Expand to show description on click (optional)
    todoCard.addEventListener('click', () => {
      // Toggle expanded view
      todoCard.classList.toggle('expanded');
      const desc = todoCard.querySelector('.description');
      if (desc) {
        desc.remove();
      } else {
        const descEl = document.createElement('p');
        descEl.className = 'description';
        descEl.textContent = todo.description || 'No description';
        todoCard.appendChild(descEl);
      }
    });

    todoListEl.appendChild(todoCard);
  });
}

// Open modal to add/edit todo
function openTodoModal(todo = null) {
  if (todo) {
    modalTitle.textContent = 'Edit Todo';
    document.getElementById('todo-id').value = todo.id;
    document.getElementById('todo-title').value = todo.title;
    document.getElementById('todo-description').value = todo.description || '';
    document.getElementById('todo-dueDate').value = todo.dueDate || '';
    document.getElementById('todo-priority').value = todo.priority;
    document.getElementById('todo-completed').checked = todo.completed;
  } else {
    modalTitle.textContent = 'New Todo';
    todoForm.reset();
    document.getElementById('todo-id').value = '';
    document.getElementById('todo-completed').checked = false;
  }
  todoModal.showModal();
}

// Handle todo form submission
function handleTodoSubmit(e) {
  e.preventDefault();

  const id = document.getElementById('todo-id').value;
  const title = document.getElementById('todo-title').value;
  const description = document.getElementById('todo-description').value;
  const dueDate = document.getElementById('todo-dueDate').value;
  const priority = document.getElementById('todo-priority').value;
  const completed = document.getElementById('todo-completed').checked;

  const project = projects.find(p => p.id === currentProjectId);
  if (!project) return;

  if (id) {
    // Edit existing
    const todo = project.getTodo(id);
    todo.title = title;
    todo.description = description;
    todo.dueDate = dueDate;
    todo.priority = priority;
    todo.completed = completed;
  } else {
    // Create new
    const newTodo = new Todo(title, description, dueDate, priority, completed);
    project.addTodo(newTodo);
  }

  saveProjects(projects);
  renderTodos();
  todoModal.close();
}

// Delete a todo
function deleteTodo(todoId) {
  const project = projects.find(p => p.id === currentProjectId);
  if (project) {
    project.removeTodo(todoId);
    saveProjects(projects);
    renderTodos();
  }
}

// Toggle completed status
function toggleTodoCompleted(todoId) {
  const project = projects.find(p => p.id === currentProjectId);
  const todo = project?.getTodo(todoId);
  if (todo) {
    todo.toggleCompleted();
    saveProjects(projects);
    renderTodos();
  }
}

// Handle new project submission
function handleProjectSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('project-name').value;
  const newProject = new Project(name);
  projects.push(newProject);
  saveProjects(projects);
  renderProjects();
  projectModal.close();
  projectForm.reset();
  // Optionally switch to new project
  switchProject(newProject.id);
}