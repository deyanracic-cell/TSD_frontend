import { IResponse } from "../response";

export interface IHttpMoveWares extends IResponse {
  data: IMoveWares;
}

export interface IHttpMoveWaresPallet {
  barcode: string;
  error: boolean;
  errorCode: number;
  mes: string;
  noActive: boolean;
  palletType: string;
  selectedMp: {code: string};
  waresSet: IPalletBarcodeInfoWare[];
}

export interface IWares {
  data: IWare,
  collapse: boolean
}

/**
 * Интерфейс для данных документа перемещения
 * @typedef IMoveWares
 * @property {string} guid идентификатор документа перемещения.
 * @property {string} number номер документа перемещения.
 * @property {string} palletBarCode штрихкод палеты перемещения (палета-получатель).
 * @property {string} status статус документа перемещения.
 * @property {string} type тип документа, для перемещения всегда 'INTERNALMOVEWARES'.
 * @property {IWare} waresSet перемещенные товары (находящиеся на палете получателе).
 * @property {IWare} wares товары палеты-источника.
 */
export interface IMoveWares {
  guid: string;
  number: string;
  palletBarCode: string;
  status: string;
  type: 'INTERNALMOVEWARES';
  waresSet: IWare[];
  // Для группировки товаров (несколько товаров с одинаковыми датами),
  // collapse - состояние сворачиваемой строки товаров с датами
  wares: IWares[]
}

/**
 * Данные просканированного штрихкода палеты или местоположения.
 */
export interface ScannedBarcodeInfo {
  sitecode: string,
  barcode: string,
  barcodeOfsite: string,
  palletBarcode: string
}

export interface IPalletBarcodeInfoWare {
  bestbeforedate: Date;
  quantity: number;
  refillTask: {isExists: boolean, quantity: number};
  unitName: string;
  unitRatio: string;
  waresCode: string;
  waresName: string;
  weightbarcode: boolean;
}

export interface IWare {
  unitName: string;
  waresCode: string;
  waresName: string;
  unitRatio: string;
  weightbarcode: boolean;
  site: string;
  quantityData: {
    quantity: number,
    quantitySource: number,
    bestbeforedate: any
  }[],
  palletbarcode?: string
}

export interface IPutRowOnPallet {
  userid: string,
  type: 'INTERNALMOVEWARES',
  guid: string,
  setMode: boolean,
  waresCode: string,
  quantity: number,
  unitName: string,
  unitRatio: string,
  palletbarcode: string,
  bestBeforeDate?: string
}

export interface IMoveAll {
  userid: string,
  type: 'INTERNALMOVEWARES',
  guid: string,
  palletbarcode: string
}

export interface DelWare {
  type: 'INTERNALMOVEWARES',
  guid: string,
  waresCode: string,
  palletbarcode: string
}

export interface BarcodeInfoWare {
  error: boolean,
  mes: string,
  errorCode: number,
  barcode: string,
  barcodetype: string,
  data: BarcodeInfoWareData,
  withdrawalDate: string
}


export interface BarcodeInfoWareData {
  code: string,
  name: string,
  waresClass: string,
  quantity: number,
  weightbarcode: boolean,
  alcohol: boolean,
  compoundAlcohol: boolean,
  replenishment: boolean,
  recycle: boolean,
  isMercury?: boolean,
  markedWare: boolean,
  markedWareDisable: boolean,
  unit: {
    name: string,
    ratio: number,
    main: string
  }
}
