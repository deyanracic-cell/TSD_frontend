import { TaskStatus } from "app/models/task-status";

// Задание сотрудника.
export interface DocumentTask {
  guid: string,
  type: string,
  status: TaskStatus,
  name: string,
  num: string,
  date: string,
}

export interface HttpDocumentTask {
  error: boolean,
  mes: string,
  errorCode: number,
  data?: DocumentTask
}

// Данные найденных заданий сотрудников.
export interface HttpFoundDocuments {
  error: boolean;
  mes: string;
  errorCode: number;
  WRITEOFFMARKS: WRITEOFFMARKS;
}

export interface WRITEOFFMARKS {
  name: string;
  quantity: number;
  tasks: DocumentTask[];
}

/**
 * Номенклатура списания марок.
 */
export interface Ware {
  code: string,
  name: string,
  quantity: number
}

/**
 * Ответ метода получения списка товаров списания марок.
 */
export interface HttpWares {
  error: boolean,
  mes: string,
  errorCode: number,
  data?: {
    wares: Ware[]
  }
}
