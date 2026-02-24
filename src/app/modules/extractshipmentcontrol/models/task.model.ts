import { TaskStatus } from "app/models/task-status";
import { Ware, IWare } from "./ware.model";

export interface IDoc {
  num: string
  numTTN: string
}

export class Task {

  guid: string
  name: string
  num: string
  status: TaskStatus
  doc: IDoc
  wares: Ware[] = []

  constructor({guid, name, num, status, doc}) {
    [
      this.guid,
      this.name,
      this.num,
      this.doc
    ] = [
      guid,
      name,
      num,
      doc
    ]
    this.setStatus(status)
  }

  setWares(wares: IWare[]) {
    this.wares = wares.map(w => new Ware(w))
  }

  setStatus(status: string) {
    try {
      const [_status, name] = Object.entries(TaskStatus).find(([k, v]) => v === status.toUpperCase())
      this.status = TaskStatus[_status];
    } catch (e) {
      throw ReferenceError(`status ${status}, not found!`);
    }
  }

  get complete(): boolean {
    return !this.wares.filter(({ rows }) => rows.find(({ isRemoved }) => !isRemoved)).length
  }
}
