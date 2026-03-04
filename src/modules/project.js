import Todo from './todo';

export default class Project {
  constructor(name, todos = [], id = null) {
    this.id = id || Date.now().toString() + name;
    this.name = name;
    this.todos = todos.map(todoData => 
      new Todo(todoData.title, todoData.description, todoData.dueDate, todoData.priority, todoData.completed, todoData.id)
    );
  }

  addTodo(todo) {
    this.todos.push(todo);
  }

  removeTodo(todoId) {
    this.todos = this.todos.filter(todo => todo.id !== todoId);
  }

  getTodo(todoId) {
    return this.todos.find(todo => todo.id === todoId);
  }
}