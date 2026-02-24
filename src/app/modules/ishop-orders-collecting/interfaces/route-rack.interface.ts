import { RouteRackWare } from "./route-rack-ware.interface";

/**
 * Стеллаж маршрута отборки.
 */
export interface RouteRack {
  name: string;
  wares: RouteRackWare[];
}
