import { OrderHeader } from "./order-header.interface";
import { OrderReturnHeader } from "./order-return-header.interface";
import { OrderReturnStatus } from "./order-return-status.enum";

export interface OrderReturnResponse {
  data: OrderReturn
}

export interface OrderReturn {
  id: string;
  status: OrderReturnStatus;
  reason: string;
  createdAt: string | Date;

  order: OrderHeader;
  items: OrderReturnItem[];
}

export interface OrderReturnItem {
  id: string;
  name: string;
  code: string;
  price: number;
  quantity: number;
  quantitySold: number;
  barcode: string;
  amount: number;
}

export interface NonReturnableItems {
  data: NonReturnableItem;
}

export interface NonReturnableItem {
  codes: string[];
}
