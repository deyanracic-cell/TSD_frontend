import { IResponse } from "../response";

export interface IHttpInternalMoveWare extends IResponse {
  data: IInternalMoveWare;
}

export interface IInternalMoveWare {
  type: string;
  guid: string;
  number: string;
}
