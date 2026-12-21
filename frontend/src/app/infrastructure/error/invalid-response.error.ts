export class InvalidResponseError extends Error {
  constructor() {
    super('Réponse invalide du serveur');
    this.name = 'InvalidResponseError';
  }
}
