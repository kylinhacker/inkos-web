const STORAGE_KEY = 'inkos_project_path';

export const storage = {
  getProjectPath(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  },

  setProjectPath(path: string): void {
    try {
      localStorage.setItem(STORAGE_KEY, path);
    } catch {
      console.error('Failed to save project path to localStorage');
    }
  },

  removeProjectPath(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      console.error('Failed to remove project path from localStorage');
    }
  },
};