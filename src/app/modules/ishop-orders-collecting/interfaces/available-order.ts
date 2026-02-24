import { ApiBaseResponse } from "app/modules/shared/models/api.model";
import {TimeSlot} from "../../ishop-orders-returns/interfaces/order-timeslot.interface";

export interface AvailableOrder {
    ID: string;
    NUMBER: string
    STATUS: string;
    TIME_SLOTE_START: string;
    TIME_SLOTE_END: string;
    QUANTITY: number;
    available: boolean;
    sourceType: string,
    createdAt?: Date;
    timeSlot?: TimeSlot;
}

export interface AvailableOrdersResponse extends ApiBaseResponse  {
  data: {
    orders: AvailableOrder[];
  }

}
