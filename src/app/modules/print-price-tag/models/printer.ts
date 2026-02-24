import { IResponse } from './response';

export interface IHttpPrinter  extends IResponse {
  printers: IPrinter[]
}

export interface IPrinter {
  name?: string;
  guid: string;

  // Включает режим поточной печати на мобильном принтере.
  mobile?: boolean;
}
