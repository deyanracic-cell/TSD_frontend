import { ApiBaseResponse } from "app/modules/shared/models/api.model";

export interface TaskCreate extends ApiBaseResponse {
  task: string
  receiptRecalculation: TaskID,
}

interface TaskID {
  guid: string,
}

export interface TaskType extends ApiBaseResponse {
  RECEIPTRECALCULATION: Task
}

interface Task {
  name: string,
  quantity: number,
  tasks: TaskInfo[]
}

export interface TaskInfo {
  guid: string,
  status: string,
  statusName: string,
  name: string,
  num: string,
  date: string,
}

export interface IdentifyWare {
  barcodetype: string,
  barcode: string,
  code: string,
  name: string,
  unit: UnitInfo,
}

interface UnitInfo {
  name: string,
  ratio: number,
  main: string
}
