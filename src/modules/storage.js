import Project from './project';

const STORAGE_KEY = 'todoApp.projects';

// Save projects array to localStorage
export function saveProjects(projects) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

// Load projects from localStorage and convert back to Project instances
export function loadProjects() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return []; // return empty array if nothing stored

  try {
    const plainProjects = JSON.parse(stored);
    // Reconstruct Project objects (todos inside will be reconstructed by Project constructor)
    return plainProjects.map(p => new Project(p.name, p.todos, p.id));
  } catch (e) {
    console.error('Failed to load projects', e);
    return [];
  }
}

// Helper to get default project if none exist
export function getDefaultProject() {
  return new Project('Default', []);
}