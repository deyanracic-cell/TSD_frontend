import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router'

import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component'

import { DocumentsService } from '../../../shared/services/documents.service'
import { SystemMessageService } from '../../../shared/services/system-message.service'

import { ComplicatedInventoryService } from '../../services/complicated-inventory.service'

import { TasksStatus } from '../../enums/tasks-status.enum'
import { Tasks } from '../../enums/tasks.enum'

import { Site } from '../../classes/site'

@Component({
  selector: 'app-load-tasks',
  templateUrl: './load-tasks.component.html',
  styleUrls: ['./load-tasks.component.css']
})
export class LoadTasksComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent

  private isPerfomedExist: boolean;
  private _activeTaskType: string;

  constructor(
    private documentsService: DocumentsService,
    private msgService: SystemMessageService,
    private router: Router,
    private route: ActivatedRoute,
    private localService: ComplicatedInventoryService
  ) { }

  ngOnInit() {
    this.localService.taskPalletActive;
    this._activeTaskType = '';
    this.getTasks();
  }

  private getTasks(): void {
    this.rbs.setDownloadScreen();

    this.documentsService
        .getTaskDocumentsList()
        .subscribe(
          (res: any) => this.handleGetTasksGoodAnswer(res),
          (err: any) => this.handleGetTasksBadAnswer(err)
        )
  }

  private handleGetTasksGoodAnswer(ans: Object): void {
    if (!this.msgService.isError(ans)) {
      this.rbs.finalScreen();
      this.checkActiveTaskIsExist(ans)

      // if (!this.checkActiveTaskIsExist(ans)) {
      //   this.router.navigate(['start'], {relativeTo: this.route.parent, fragment: JSON.stringify(ans)})
      // } else {
      //   this.loadTaskData(this._activeTaskType)
      // }
    }
  }

  private checkActiveTaskIsExist(tasks: Object): void {
    let exists = false;
    for (const key in Tasks) {
      if (Tasks.hasOwnProperty(key)) {
        if (tasks[key.toUpperCase()] && tasks[key.toUpperCase()] !== undefined && tasks[key.toUpperCase()].quantity > 0) {
          if (this.checkActiveTaskByType(tasks[key.toUpperCase()].tasks, Tasks[key])) {
            // return true
            this.localService.typecode = key.toUpperCase();
            exists = true;
          }
        }
      }
    }
    if (exists) {
      this.loadTaskData(this._activeTaskType)
    } else {
      this.localService.tasks = tasks;
      this.router.navigate(['start'], {relativeTo: this.route.parent})
      // this.router.navigate(['start'], {relativeTo: this.route.parent, fragment: JSON.stringify(tasks)})
    }
    // return false
  }

  private checkActiveTaskByType(tasks: Array<Object>, taskType): boolean {
    for (const task of tasks) {
      if (task['status'] === TasksStatus.perfomed) {
        this.localService.guid = task['guid'];
        this._activeTaskType = taskType;
        // this.loadTaskData(taskType);
        return true
      }
    }

    return false
  }

  private loadTaskData(taskType): void {
    this.documentsService
        .getTaskDocument(this.localService.guid)
        .subscribe(
          (res: any) => this.handleLoadTaskDataGoodAnswer(res, taskType),
          (err: any) => this.handleLoadTaskDataBadAnswer(err)
        )
  }

  private handleLoadTaskDataGoodAnswer(ans: Object, taskType): void {
    if (!this.msgService.isError(ans)) {
      this.rbs.finalScreen();
      this.localService.guidForWares = ans['docs'][0]['guid'];
      const obj: Object = ans['object'];
      this.localService.site = new Site(obj['position'], obj['positionBarcode'], obj['palletBarcode']);
      this.localService.taskPalletActive = obj;
      this.localService.taskPalletActive['taskType']=taskType;
      this.router.navigate(['site-and-pallet'], { relativeTo: this.route.parent})
    } else {
      this.rbs.finalScreen();
      this.msgService.systemErrorMessage = ans['mes']
    }
  }

  private handleLoadTaskDataBadAnswer(err: string): void {
    this.msgService.systemErrorMessage = err
  }

  private handleGetTasksBadAnswer(ans: Object): void {
    this.msgService.systemErrorMessage = `статус: ${ans['status']} -> описание: ${ans['statusText']} -> url: ${ans['url']}`;
    this.rbs.finalScreen()
  }

}
