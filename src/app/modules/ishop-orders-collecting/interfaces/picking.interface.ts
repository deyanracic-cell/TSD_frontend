import { ApiBaseResponse } from "app/modules/shared/models/api.model";
import { OrderReplacementMethod } from "./order-replacement-method.enum";
import {OrderStatus} from "../../ishop-orders-returns/interfaces/order-status.enum";
import {TimeSlot} from "../../ishop-orders-returns/interfaces/order-timeslot.interface";

interface PickingUser {
  id: number;
  fio: string;
  userName: string;
  userOS: string;
  isValid: boolean;
  isMerch: boolean;
  barcode: string;
  sessionStart: string;
  proxy: any;
  newSession: boolean;
}

interface Box {
  barcode: string;
  user: PickingUser;
}

interface SiteInfo {
  barcode: string;
  name: string;
}

interface Ware {
  code: string;
  name: string;
}

interface WarePicking {
  ware: Ware;
  quantity: number;
}

export interface OrderWare {
  code: string;
  name: string;
  balance: number;
  status: number;
  order: string;
  statusDesk: string;
  required: boolean;
  quantity: string;
  siteInfo: SiteInfo[];
  measure: string;
  price: string;
  picture: string;
  analogs: any[];
  segment: string;
  balanceSite: number;
  warePickings: WarePicking[];
}

export class Order {
  id: string;
  number: string;
  weight: string;
  timeSlot: TimeSlot;
  replacementMethod: OrderReplacementMethod | null;
  complete: boolean;
  pause: boolean;
  boxes: Box[];
  cheque: string;
  prepared: boolean;
  cashboxDoc: any;
  selfDelivery: boolean;
  orderWares: OrderWare[];
  comment: string;
  phone: string;
}

export interface Picking {
  id: string;
  active: boolean;
  user: PickingUser;
  zones: string[];
  orders: Order[];
}

export interface PickingResponse extends ApiBaseResponse {
  data: Picking|null;
}

export interface OrderStatusResponse extends ApiBaseResponse {
  data: OrderStatus;
}
