import { ApiBaseResponse } from "app/modules/shared/models/api.model";

export interface DocumentReco extends ApiBaseResponse {
  guid: string, // УИД документа "Пересчет доверительной приемки"
  data: ListWares[],
}

export interface ListWares {
  guidline: string,
  guidgoods: string, // уид номенклатуры
  code: string,
  name: string,
  unit: string,
  barcode: string,
  quantity: number, // количество по документу "Подтверждение заказа"
  quantityfact: number, // фактическое количество
  quantitydefect: number, // количество брака
  quantityexpired: number, // количество просрочка
  quantitykgs: number, // количество критический срок годности
  quantitydefecttk: number, // количество дефектов от транспортной компании
  productiondate: string
}

export interface DocumentList extends ApiBaseResponse {
  guidreceiptRecalculation: string, // УИД документа "Пересчет доверительной приемки"
  guidtask: string, // УИД задания по документу Пересчет доверительной
  guidreceiptWares: string[]
}

export interface WaresReceipt extends ApiBaseResponse {
  data: DocWaresReceipt[]
}

interface DocWaresReceipt {
  guidreceiptWares: string,
  code: string,
  wares: WareReceipt[]
}

export interface WareReceipt {
  code: string,
  dategoods: string,
  quantity: number,
  wareguid: string,
  warename: string
}

export interface WaresDataList {
  listWaresRecalculation: ListWares[];
  listWaresReceipts: WareReceipt[];
}
