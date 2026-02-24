import {ApiBaseResponse} from "../../shared/models/api.model";
import {TimeSlot} from "../../ishop-orders-returns/interfaces/order-timeslot.interface";

export interface OrderResponse extends ApiBaseResponse {
  data: Order;
}

export interface Order {
  number: number;
  timeSlot: TimeSlot;
  wares: OrderWare[];
}

export interface OrderWare {
  name: string;
  code: string;
  price: number;
  quantity: number;
  barcode: string;
  weight: boolean;
  unit: Unit;
  marks: Mark[];
}

export interface Mark {
  mark: string;
  quantity: number;
}

export interface Unit {
  ratio: number;
  name: string;
  main: string;
}

export interface OrderForEditing {
  orderId: string;
  number: string;
  editing: boolean;
}

export interface EditingOrderResponse {
  count: number;
  next: string;
  previous: string;
  results: OrderForEditing[];
}

export interface NonEditableItemResponse {
  data: NonEditableItems;
}

export interface NonEditableItems {
  codes: string[];
}

export interface OrderEditingResponse extends ApiBaseResponse {
  data: OrderEditing
}

export interface OrderEditing {
  id: string;
  orderId: string;
}

export interface ItemChange {
  wareCode: string;
  quantity: number;
  mark: string;
  mark_type: string;
}
