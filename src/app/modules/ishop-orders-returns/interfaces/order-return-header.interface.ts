import { OrderReturnStatus } from "./order-return-status.enum";

export interface OrderReturnHeader {
  id: string;
  status: OrderReturnStatus;
  order: string;
}
