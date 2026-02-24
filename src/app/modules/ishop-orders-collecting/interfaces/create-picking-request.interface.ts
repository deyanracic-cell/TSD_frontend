export interface PickingOrdersBoxCreateRequest {
  // order_id: number;
  id: string
  box_barcode: string;
}

export interface PickingCreateRequest {
  user_id: number;
  orders: PickingOrdersBoxCreateRequest[];
}
