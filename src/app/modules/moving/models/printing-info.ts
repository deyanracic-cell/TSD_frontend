export interface IPrintingInfoProduction {
  userid: string;
  type: 'INTERNALMOVEPRODUCTION';
  guid: string;
  printerGuid: string;
  format: PrintFormat;
}

export interface IPrintingInfoWare {
  userid: string;
  type: 'INTERNALMOVEWARES';
  guid: string;
  printerGuid: string;
  format: PrintFormat;
}

export type PrintFormat = 'A5' | 'A6'
