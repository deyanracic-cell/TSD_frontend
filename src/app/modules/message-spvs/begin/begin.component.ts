import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'

import { DocumentsService } from '../../shared/services/documents.service'
import { SystemMessageService } from '../../shared/services/system-message.service'
import { NewTaskTypes } from '../../../models/task-types.model'
import { ComponentHandlers, ResponseHandle } from '../../../helpers/handlers';

@ComponentHandlers()
@Component({
  selector: 'app-begin',
  templateUrl: './begin.component.html',
  styleUrls: ['./begin.component.css']
})
export class BeginComponent implements OnInit {

  tasksAmount: number;
  taskType: string;
  tasks: Array<Object>;
  handleMessage: MessageHandler;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private docsService: DocumentsService,
    private msgService: SystemMessageService
  ) { }

  ngOnInit() {
    this.tasksAmount = 0;
    this.taskType = NewTaskTypes.messageSPVS;
    this.getTasks()
  }

  private getTasks(): void {
    this.docsService
        .getTaskDocumentsList()
        .subscribe(
          (res: any) => this.handleGetTasksGoodAnswer(res),
          (err: any) => this.handleMessage(err)
        )
  }

  @ResponseHandle()
  private handleGetTasksGoodAnswer(ans: Object): void {
    this.tasks = [];
    this.tasksAmount = 0;
    if (ans[this.taskType] && ans[this.taskType]['tasks'].length) {
      this.getTasksAmount(ans[this.taskType]['tasks'])
    }
  }

  private getTasksAmount(tasks: Array<Object>): void {
    this.tasksAmount = 0;
    this.tasks = tasks;
    for (const task of tasks) {
      if (task['status'] === 'WAIT') {
        this.tasksAmount += 1
      } else if (task['status'] === 'PREPARATION' || 'PERFORMED') {
        this.handleChangeTaskStatusToNextGoodAnswer(task['guid']);
      }
    }
  }

  handleBtnClick(): void {
    this.docsService
        .changeTaskStatusToNext(this.tasks[0]['guid'])
        .subscribe(
          (res: any) => {
            if (!res.error) {
              this.handleChangeTaskStatusToNextGoodAnswer(this.tasks[0]['guid'])
            } else {
              this.handleMessage(res['mes']);
            }
          },
          (err: any) => this.handleMessage(err)
        )
  }

  private handleChangeTaskStatusToNextGoodAnswer(guid): void {
    this.router.navigate(['scan'], {relativeTo: this.route.parent, fragment: this.tasks[0]['guid']})
  }
}
