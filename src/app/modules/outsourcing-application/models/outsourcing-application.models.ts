import { TaskStatus } from "app/models/task-status";

export interface HttpResponse {
  error: boolean;
  mes: string;
  errorCode: number;
}

// Доступные направления сотрудника.
export interface Direction {
  streamName: string;
  streamCode: string;
  streamEdit: boolean;
}

// Данные списка направлений.
export interface HttpDirection extends HttpResponse {
  data: Direction[];
}

export interface HttpApplicationOutsourcing extends HttpResponse {
  data: ApplicationData[];
}

export interface ApplicationData {
  gender: string;
  typeWork: string;
  guidTypeWork: string;
  dateStart: string;
  dateEnd: string;
  schedule: string;
  guidSchedule: string;
  guidStringTask: string
}

export interface ApplicationTableData {
  count: number;
  gender: string;
  typeWork: string;
  dateStart: string;
  dateEnd: string;
  schedule: string;
}

export interface ApplicationAddData {
  count: number;
  gender: string;
  typeWork: string;
  dateStart: Date;
  dateEnd: Date;
  typeWorkGuid: string;
  scheduleGuid: string;
  schedule: string;
  comment: string;
}

export interface BankOfHours {
  rest: number;
  all: number;
}

export interface HttpOutsourcingBankOfHours extends HttpResponse {
  data: BankOfHours;
}

export interface MonthData {
  number: number;
  name: string;
}

export interface OutsourcingTypeWork {
  code: string;
  guid: string;
  name: string;
}

export interface HttpOutsourcingTypeWork extends HttpResponse {
  data: OutsourcingTypeWork[];
}

export interface OutsourcingSchedule {
  guid: string;
  name: string;
}

export interface HttpOutsourcingSchedule extends HttpResponse {
  data: OutsourcingSchedule[];
}
