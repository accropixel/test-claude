// Sélecteurs partagés par les specs de présentation et smoke ; les `data-testid` sont dans task-list.component.ts.
const byId = (root: ParentNode, id: string): HTMLElement | null => root.querySelector(`[data-testid="${id}"]`);
const allById = (root: ParentNode, id: string): HTMLElement[] => Array.from(root.querySelectorAll(`[data-testid="${id}"]`));
const rowAt = (root: ParentNode, row: number): HTMLElement => allById(root, 'task-row')[row];

export const taskView = (root: HTMLElement) => ({
  title: () => byId(root, 'task-page-title'),
  form: () => byId(root, 'task-form') as HTMLFormElement,
  titleInput: () => byId(root, 'task-title-input') as HTMLInputElement,
  error: () => byId(root, 'task-error'),
  empty: () => byId(root, 'task-empty'),
  remaining: () => byId(root, 'task-remaining'),
  rows: () => allById(root, 'task-row'),
  rowTitles: () => allById(root, 'task-title').map((e) => e.textContent),
  addButton: () => byId(root, 'task-add-button') as HTMLButtonElement,
  checkbox: (row = 0) => byId(rowAt(root, row), 'task-done-checkbox') as HTMLInputElement,
  deleteButton: (row = 0) => byId(rowAt(root, row), 'task-delete-button') as HTMLButtonElement,
});
