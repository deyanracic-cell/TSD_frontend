import { RouterOrderAnalog } from "./router-order-analog.interface";

/**
 * Товар заказа в стеллаже маршрута отборки.
 */
export interface RouteOrderWare {
  code: string;
  name: string;
  balance: number;
  status: number;
  order: number;
  statusDesk: string;
  required: boolean;
  quantity: number;
  siteInfo: {
    barcode: string;
    name: string;
  }[];
  measure: string;
  price: number;
  picture: string;
  replace: any[];
  replaced: any[];
  analogs: RouterOrderAnalog[];
  segment: string;
  balanceSite: number;
  warePickings: {
    ware: {
      code: string;
      name: string;
    };
    quantity: number;
  }[];
};
