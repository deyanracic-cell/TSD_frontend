import { ApiBaseResponse } from "app/modules/shared/models/api.model";


export interface PickingCompletedOrder {
  ID: string;
  NUMBER: string
}
export interface PickingCompletedOrders {
  orders: PickingCompletedOrder[];
}


export interface PickingCompletedOrdersResponse extends ApiBaseResponse {
  data: PickingCompletedOrders;
}
