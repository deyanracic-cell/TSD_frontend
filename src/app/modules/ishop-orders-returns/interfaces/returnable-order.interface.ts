import { OrderReturnHeader } from "./order-return-header.interface";
import { OrderReturnStatus } from "./order-return-status.enum";
import {TimeSlot} from "./order-timeslot.interface";



export interface ReturnableOrder {
  id: string;
  number: string;
  timeSlot: TimeSlot;
  status: string;
  returnStatus: OrderReturnStatus;
  total: number;
  waresCount: number;
  cashboxDoc: {
    id: string;
    type: string;
    date: string | Date;
  };
  orderReturn: OrderReturnHeader  | null;
}

export interface ReturnableOrderResponse {
  count: number;
  next: string;
  previous: string;
  results: ReturnableOrder[];
}

