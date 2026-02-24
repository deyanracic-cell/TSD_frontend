import { RouteRack } from "./route-rack.interface";

/**
 * Элемент маршрута отборки.
 */
export interface RouteItem {
  id: string;
  name: string;
  racks: RouteRack[];
  segments: Record<string, boolean>[];
}
