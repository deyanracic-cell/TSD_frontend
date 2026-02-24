import { Order } from "./order.model";

export interface OrderChequeCreateResponse {
  error: boolean;
  code: number;
  message: string;
  data: Order;
}
