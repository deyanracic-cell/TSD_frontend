import { Order } from "./order.model";

export interface OrdersResponse {
  error: boolean;
  code: number;
  message: string;
  data: {
    count: number;
    next: string | null;
    previous: string | null;
    results: Order[];
  };
}
