import { OrderStatus } from "./order-status.enum";
import {TimeSlot} from "./order-timeslot.interface";

export interface OrderHeader {
  id: string;
  number: string;
  orderId: number;
  timeSlot: TimeSlot;
  status: OrderStatus;
  assembled: boolean;
  cashboxDoc: {
    id: string;
    type: string;
    date: string | Date;
  };
}

