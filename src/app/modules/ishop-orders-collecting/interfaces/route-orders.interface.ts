import { ApiBaseResponse } from "app/modules/shared/models/api.model";
import { RouteItem } from "./route-item.interface";
import { RouteOrderWare } from "./route-order-ware.interface";
import { OrderBox } from "./order-box.interface";
import { RouteRackWare } from "./route-rack-ware.interface";

export interface RouteOrders {
  guid1c: string | null;
  route: RouteItem[];
  noSite: RouteRackWare[];
  comments: RouteOrdersComment;
}

export interface RouteOrdersComment {
  [orderId: string]: string
}


export interface PickingRouteResponse extends ApiBaseResponse {
  data: RouteOrders;
}
