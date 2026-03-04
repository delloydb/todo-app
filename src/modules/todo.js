export default class Todo {
  constructor(title, description, dueDate, priority, completed = false, id = null) {
    this.id = id || Date.now().toString(); // simple unique id
    this.title = title;
    this.description = description;
    this.dueDate = dueDate;
    this.priority = priority;
    this.completed = completed;
  }

  toggleCompleted() {
    this.completed = !this.completed;
  }
}