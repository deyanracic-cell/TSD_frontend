export interface TaskInfo {
  name: string
  num: string
  date: string
  guid: string
  type: string
  status: string
  mes: string
}

export interface documentTask {
  error: boolean
  mes: string
  errorCode: number
  data: TaskInfo
}
