import { OrderUser } from "./order-user.interface"

/**
 * Коробка заказа.
 */
export interface OrderBox {
  barcode: string
  user: OrderUser
}
