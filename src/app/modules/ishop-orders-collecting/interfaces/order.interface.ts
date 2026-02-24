import { OrderBox } from "./order-box.interface"

/**
 * Формат ответа api с данными заказа.
 */
export interface HttpOrder {
  error: boolean
  code: number
  message: string
  data?: Order
}

/**
 * Отобранный заказа.
 */
export interface Order {
    order_id: number;
    route_id: number;
    weight: string;
    time_slot: string | Date;
    complete: boolean;
    count_wares: number;
    pause: boolean;
    boxes: OrderBox[];
    cheque: string;
    prepared: boolean;
    cashbox_doc: {
      id: string,
      type: string,
      date: string
    };
    self_delivery: boolean;
}

