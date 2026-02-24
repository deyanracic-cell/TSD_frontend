export enum JobStatus {
  performed = 'PERFORMED',
  wait = 'WAIT',
  error = 'ERROR',
  done = 'DONE',
}

export enum JobType {
  receiptEnding = 'ПриемкаЗавершение',
  printPriceTag = 'ПечатьЦенника'
}

export interface IJobStatusResponse {
  error: boolean;
  mes: string;
  errorCode: number;
  data: IJobStatus[]
}

export interface IJobStatus {
  operation: JobType;
  status: JobStatus;
  message: string;
  docs: string;
}
