/**
 * Базовая структура ответа API 1C.
 */
export interface ApiBaseResponse {
  error: boolean;
  errorCode: number;
  mes: string;
}


/**
 * Формат ответа на запрос остатков в API 1C HMS.
 */
export interface ApiWareRest extends ApiBaseResponse {
  error: boolean;
  errorCode: number;
  mes: string;
  data: WareRest[];
}

export interface WareRest {
  restAmount: number;
  saleRestrict: number;
  activityOrder: boolean;
}


export interface BarcodeInfoWare {
  code: string;
  name: string;
  waresClass: string;
  quantity: number;
  weightbarcode: boolean;
  alcohol: boolean;
  compoundAlcohol: boolean;
  replenishment: boolean;
  recycle: boolean;
  isMercury: boolean;
  markedWare: boolean;
  markedWareDisable: boolean;
  variableWeight: boolean;
  pieceWeight: boolean;
  waresType: string;
  mpp: number;
  plu: number;
  segment: string;
  producerName: string;
  saleWithoutMark: boolean;
  markedProductionType: {
    code: string;
    name: string;
  };
  unit: {
    name: string;
    ratio: number;
    main: string;
  };
  withdrawalDate: string;
}

export interface BarcodeInfoWareResponse extends ApiBaseResponse {
  barcode: string;
  barcodetype: string;
  data?: BarcodeInfoWare;
}
