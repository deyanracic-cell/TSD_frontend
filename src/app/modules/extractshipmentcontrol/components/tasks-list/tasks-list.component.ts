import { Component, OnInit, Type } from '@angular/core';
import { ExtractShpmentControlStore } from '../../services/store';
import { TaskStatus } from 'app/models/task-status';
import { Task } from '../../models/task.model';
import { Observable } from 'rxjs';
import { fromMobx } from 'app/helpers/from-mobx';
import { Screen } from '../../models/screen.model';
import { MatDialog } from '@angular/material';
import { AlertComponent } from '../popup/alert/alert.component';

@Component({
  selector: 'app-extractshipmentcontrol-list',
  templateUrl: './tasks-list.component.html',
  styleUrls: ['./tasks-list.component.css']
})
export class TasksListComponent implements OnInit, Screen {

  tasks$: Observable<Task[]>
  statuses = TaskStatus;

  goBack: () => void
  setScreen: (screen: Type<any>) => void

  constructor(
    private store: ExtractShpmentControlStore,
    private dialog: MatDialog,
  ) {
    this.tasks$ = fromMobx(() => store.tasks);
  }

  showConfirm(message): Observable<boolean> {
    return this.dialog.open(AlertComponent, {data: {
      buttonYes: "Да",
      buttonNo: "Отмена",
      title: "Начать задачу?",
      content: message
    }})
    .afterClosed();
  }

  ngOnInit() {
  }

  openTask(task: Task) {
    this.showConfirm(task.name).subscribe(ans => ans && this.store.setActiveTask(task))
  }

}
