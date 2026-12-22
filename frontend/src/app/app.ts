import { Component } from '@angular/core';
import { TaskListComponent } from './feature/task.f/presentation/task-list.component';

@Component({
  selector: 'app-root',
  imports: [TaskListComponent],
  template: '<app-task-list />',
})
export class App {}
