import { OrderBox } from "./order-box.interface";
import { RouteOrderWare } from "./route-order-ware.interface";

/**
 * Товар стеллажа маршрута отборки.
 */
export interface RouteRackWare {
  // orderId: number;
  id: string;
  number: string;
  boxes: OrderBox[];
  rackCode?: string;
  side?: string;
  pallet?: string;
  ware: RouteOrderWare;
  siteName?: string;
  siteBarcode?: string;
}
