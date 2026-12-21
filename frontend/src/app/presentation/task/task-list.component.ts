import { Component, OnInit, inject } from '@angular/core';
import { TaskStore } from '../../application/task/task.store';

@Component({
  selector: 'app-task-list',
  template: `
    <h1>Ma todolist</h1>

    <form (submit)="add($event, input)">
      <input #input placeholder="Nouvelle tâche" aria-label="Nouvelle tâche" />
      <button type="submit">Ajouter</button>
    </form>

    @if (store.error(); as error) {
      <p class="error" role="alert">{{ error }}</p>
    }

    <ul>
      @for (task of store.tasks(); track task.id) {
        <li [class.done]="task.done">
          <input
            type="checkbox"
            [checked]="task.done"
            (change)="store.toggle(task.id)"
            [attr.aria-label]="'Terminer ' + task.title"
          />
          <span>{{ task.title }}</span>
          <button type="button" (click)="store.remove(task.id)">Supprimer</button>
        </li>
      } @empty {
        <li>Aucune tâche</li>
      }
    </ul>

    <p>{{ store.remaining() }} tâche(s) restante(s)</p>
  `,
  styles: `
    :host { display: block; max-width: 32rem; margin: 2rem auto; font-family: sans-serif; }
    ul { list-style: none; padding: 0; }
    li { display: flex; gap: 0.5rem; align-items: center; padding: 0.25rem 0; }
    li span { flex: 1; }
    .done span { text-decoration: line-through; opacity: 0.6; }
    .error { color: #b00020; }
  `,
})
export class TaskListComponent implements OnInit {
  protected readonly store = inject(TaskStore);

  ngOnInit(): void {
    this.store.load();
  }

  protected add(event: Event, input: HTMLInputElement): void {
    event.preventDefault();
    const title = input.value.trim();
    if (!title) return;
    this.store.add(title, () => (input.value = ''));
  }
}
