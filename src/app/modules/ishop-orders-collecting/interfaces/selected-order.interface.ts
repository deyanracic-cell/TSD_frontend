import {TimeSlot} from "../../ishop-orders-returns/interfaces/order-timeslot.interface";

export interface SelectedOrder {
  id: string;
  number: string;
  timeSlot: TimeSlot;
  quantity: number;
  boxBarcode: string;
}
