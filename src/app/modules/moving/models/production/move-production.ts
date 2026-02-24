import { IResponse } from "../response";

export interface IHttpMoveProduction extends IResponse {
  data: IMoveProductionWares;
}

export interface IMoveProductionWares {
  basis: {
    type: string;
    guid: string;
  },
  type: string;
  guid: string,
  number: string,
  status: string,
  userid: string,
  shop: string
  palletBarCode: string,
  wares: IWare[]
}

export interface IWare {
  code: string;
  name: string;
  unitName: string;
  unitNameOrder?: string;
  plan: number;
  fact: number;
  factOrder?: number;
  quantity: number;
  quantityOrder?: number;
}

export interface IHttpActiveMoveProduction extends IResponse {
  data: IMoveProduction;
}

export interface IMoveProduction {
  type: string;
  guid: string;
  number: string;
  numberOfInternalOrder: string;
  destination : string;
}
