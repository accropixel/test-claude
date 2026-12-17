export class TaskNotFoundException extends Error {
  constructor(id: string) {
    super(`Tâche introuvable : ${id}`);
  }
}
