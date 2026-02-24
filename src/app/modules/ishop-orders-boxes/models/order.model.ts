import { CashboxDoc } from "./cashbox-doc.model";
import {TimeSlot} from "../../ishop-orders-returns/interfaces/order-timeslot.interface";

export interface Order {
  id: string;
  number: string;
  orderID: number;
  timeSlot: TimeSlot;
  status: string;
  assembled: boolean;
  editing: boolean;
  boxes: any[];
  cashboxDoc: CashboxDoc;
}
