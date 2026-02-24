import { IResponse } from "../response";

export interface IHttpListInternalOrder extends IResponse {
  data: IInternalOrder[];
}

export interface IInternalOrder {
  guid: string;
  number: string;
  date: Date;
  segment: string;
  shop: string;
  destination: string;
}
