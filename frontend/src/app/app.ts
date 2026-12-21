import { Component } from '@angular/core';
import { TaskListComponent } from './presentation/task/task-list.component';

@Component({
  selector: 'app-root',
  imports: [TaskListComponent],
  template: '<app-task-list />',
})
export class App {}
