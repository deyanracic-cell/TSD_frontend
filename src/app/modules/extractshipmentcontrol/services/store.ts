import { Injectable, Type } from "@angular/core";
import { observable, action, runInAction } from "mobx";
import { Observable } from "rxjs";
import { ExtractShpmentControlService } from "./local.service";
import { Task } from "../models/task.model";
import { TaskStatus } from "app/models/task-status";
import { IWare } from "../models/ware.model";
import { BaseStore } from "app/modules/shared/classes/store.base";


@Injectable()
export class ExtractShpmentControlStore extends BaseStore {

  @observable activeScreen: Type<any>
  @observable tasks: Task[]
  @observable activeTask: Task

  constructor(
    private localService: ExtractShpmentControlService
  ) {
    super();
  }

  getTasks() {
    this.request(
      () => this.localService.getTasks(),
      (obj) => runInAction(() => {
        if (obj) {
          this.tasks = []
          for (const t of <Array<any>>obj) {
            const task = new Task(t)
            if (task.status === TaskStatus.performed) {
              this.activeTask = task
              this.getTaskWares()
            }
            this.tasks.push(task)
          }
        } else {
          this.tasks = null
          throw Error("Нет доступных задач")
        }
      })
    )
  }

  getTaskWares() {
    this.request(
      () => this.localService.getTaskWares(this.activeTask.guid),
      obj => runInAction(() => this.activeTask.setWares(<IWare[]>obj))
    )
  }

  setActiveTask(task: Task) {
    this.request(
      () => this.localService.taskChangeStatus(task.guid, TaskStatus.performed),
      () => {
        task.setStatus(TaskStatus.performed)
        runInAction(() => {
          this.activeTask = task
          this.getTaskWares()
        })
      }
    )
    this.activeTask = task
  }

  removeBox(boxBarcode: string) {
    this.request(
      () => this.localService.removeBox(this.activeTask.guid, boxBarcode),
      _ => this.getTaskWares()
    )
  }

  removeWare(waresCode: string, waresCount: number) {
    this.request(
      () => this.localService.removeWare(this.activeTask.guid, waresCode, waresCount),
      _ => this.getTaskWares()
    )
  }

  closeTask() {
    const updateTaskInfo = () => {
      runInAction(() => this.activeTask = null)
      this.getTasks()
    }
    this.request(
      () => this.localService.taskChangeStatus(this.activeTask.guid, TaskStatus.done),
      updateTaskInfo,
      updateTaskInfo,
    )
  }

  @action setActiveScreen(screen: Type<any>) {
    this.activeScreen = screen
  }

}
