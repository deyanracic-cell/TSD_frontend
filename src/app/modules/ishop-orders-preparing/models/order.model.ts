import { OrderBox } from "./order-box.model";

export interface PreparingOrder {
  id: string;
  number: string;
  status: string;
  boxes: OrderBox[];
}
