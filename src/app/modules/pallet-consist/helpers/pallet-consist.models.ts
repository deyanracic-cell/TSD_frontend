import { TaskStatus } from '../../../models/task-status';

export interface ReconciliationTaskInterface {
  guid: string;
  uid?: string;
  name: string;
  status: string|TaskStatus,
  num: string;
  date: string;
  palletBarcode?: string;
  object?: {
    position: string,
    positionBarcode: string,
    palletBarcode: string
  };
  wares?: ReconciliationWareInterface[];
  rows: {
    date: string, // "2019-01-14T17:00:54"
    number: string,
    quantity: number,
    unit: {name: string, ratio: number},
    wares: {code: string, name: string, barcode: string},
  }[];
}

export interface ReconciliationWareInterface {
  bestbeforedate?: string; // "2018-04-20T00:00:00"
  dates: {date: string, quantity: number}[];
  quantity: number;
  refillTask?: {isExists: boolean, quantity: number};
  waresCode: string; // "322983"
  waresName: string; // "Чай Краснодарский черный бергамот 25пак"
  weightbarcode: boolean;
  checked?: number;
}
