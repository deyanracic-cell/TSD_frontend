import { Injectable, Type } from "@angular/core";
import { observable, action, runInAction } from "mobx";
import { Task } from "../models/task.model";
import { PositionReconcliationService } from "./local.service";
import { BaseStore } from "app/modules/shared/classes/store.base";
import { TaskStatus } from "app/models/task-status";
import { Observable } from "rxjs";
import { map, finalize, catchError } from "rxjs/operators";
import { hmsResponseHandler } from "app/helpers/hmsHandler";

@Injectable()
export class PositionReconcliationStore extends BaseStore {

  @observable activeScreen: Type<any>
  @observable tasks: Task[]
  @observable activeTask: Task
  flagCheckStatus: boolean = false
  @observable flagUpdate: boolean = false

  intervalGetStatudERP: NodeJS.Timer

  constructor(
    private localService: PositionReconcliationService
  ) {
    super();
  }

  @action setFlagUpdate(value: boolean) {
    console.log("setFlagUpdate", value)
    this.flagUpdate = value
  }

  @action setActiveScreen(screen: Type<any>) {
    this.activeScreen = screen
  }

  @action removeTask() {
    this.activeTask = null
  }

  checkStatusERP() {
    if (this.intervalGetStatudERP) return;
    this.intervalGetStatudERP = setInterval(() => {
      if (!this.flagCheckStatus) {
        if (!this.activeTask.isProcecced()) {
          this.flagCheckStatus = true;
          this.getOrCreateTask(this.activeTask.guid, false)
        } else {
          clearInterval(this.intervalGetStatudERP)
          this.intervalGetStatudERP = null
        }
      }
    }, 10000)
  }

  getOrCreateTask(guid: string = null, onSpinner: boolean = true) {
    this.request(
      () => this.localService.getOrCreateTask(guid),
      ans => runInAction(() => {
        const task = new Task(<any>ans)
        this.activeTask = task;
        this.flagCheckStatus = false
      }),
      null, onSpinner
    )
  }

  taskChangeStatus(status: TaskStatus): Observable<void> {
    const loadingOff = this.loadingOn()
    return this.localService
    .taskChangeStatus(this.activeTask.guid, status)
    .pipe(
      map(_ => runInAction(() => {
        if (status == TaskStatus.done) {
          this.activeTask = null;
        } else {
          this.activeTask.setStatus(status)
        }
      })),
      catchError(err => {
        this.handleMessage(err)
        throw err;
      }),
      finalize(loadingOff)
    )
  }

  addOrRemoveBox(barcode: string, palletBarcode: string = null, layer: number = null): Observable<any> {
    const loadingOff = this.loadingOn();
    return this.localService
    .addOrRemoveBox(this.activeTask.guid, barcode, palletBarcode, layer)
    .pipe(
      map(hmsResponseHandler),
      // map(boxes => runInAction(() => this.activeTask.setBoxes(<any[]>boxes))),
      catchError(err => {
        this.handleMessage(err)
        throw err;
      }),
      finalize(loadingOff)
    )
  }
}
