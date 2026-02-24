import { TaskInfo } from "./task.interface";
import { Wares } from "./ware.interface";

export interface documentInfo {
  name: string,
  quantity: number,
  tasks: TaskInfo[]
}

export interface documentWares {
  error: boolean
  mes: string
  errorCode: number
  data: Wares
}

export interface formatDocument {
  error: boolean
  mes: string
  errorCode: number
  data : TaskInfo
}

export interface headerDoc {
  error: boolean
  mes: string
  errorCode: number
  CONNECTTAP: documentInfo
}
