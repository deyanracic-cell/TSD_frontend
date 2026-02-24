export interface IRowConfirmationOrder {
  name: string,
  guid: string,
  type: string,
  dateReceipt: string,
  group: string,
  check: boolean,
  selected: boolean
  trustPallets: boolean,
  checkTrustPallets: boolean,
  trustType: string,
  totalSum: string,
  route: string,
  seal: string,
  anomaly: string,
  production: boolean,
  wares: Ware[],
  warehouse: string,
  ttnDate: string,
  ttnNumber: string
}

export interface Ware {
  ware: string;
  type: string;
}

export interface IRoutesAnomaly {
  route: string,
  seal: string,
  anomaly: string
}

export interface IDocsOfConfirmationOrder {
  guid: string,
  type: string,
  crossdocking?: boolean,
}
export interface IConfirmationOrder {
  name: string,
  guid: string,
  trust: boolean,
  trustPallets: boolean,
  checkTrustPallets: boolean,
  trustType: string,
  rows: IRowConfirmationOrder[]
}
export interface IHttpConfirmationOrderList {
  error: boolean,
  mes: string,
  errorCode: number,
  task: string,
  data: IConfirmationOrder[]
}

export interface IPalletOfTask {
  guid: string,
  type: string,
  number: string,
  dateReceipt: string,
  barcode: string,
  created: boolean,
  selected: boolean,
  anomalies: string[],
  wares: Ware[],
  warehouse: string
}

export interface Ware {
  ware: string;
  type: string;
}

// Tasks
export interface IHttpGetUserTask {
  error: boolean,
  mes: string,
  errorCode: number,
  RECEIPTWARES: {
    nam: string,
    quantity: number,
    tasks: IUserTask[]
  }
}

export interface IUserTask {
  guid: string,
  status: string,
  name: string,
  num: string,
  date: string,
  trust: boolean,
  printerGuid?: string,
  printAct?: boolean,
  pretension?: boolean,
  fotoPretension?: boolean
}



//// Response of create user
export interface IHttpStartUserTaskResponse {
  error: boolean,
  mes: string,
  errorCode: number,
  task: string,
  data: IHttpStartUserTaskResponseData[]
}

export interface IHttpStartUserTaskResponseData {
  name: string,
  guid: string,
  trust: boolean,
  trustPallets: boolean,
  checkTrustPallets: boolean,
  trustType: string,
  printAct: boolean,
  rows: IHttpStartUserTaskResponseDataRow[]
}
export interface IHttpStartUserTaskResponseDataRow {
  name: string,
  guid: string,
  type: string,
  dateReceipt: string,
  group: string,
  check: boolean,
  trustPallets: boolean,
  checkTrustPallets: boolean,
  selected: boolean,
  trustType: string
}
/////

export interface IHttpStartUserTaskRequest {
  userid: string,
  type: string,
  docs: IStartUserTaskDocs[]
}

export interface IStartUserTaskDocs {
  guid: string,
  type: string
}



//pallets

export interface IHttpGetPallets {
  error: boolean,
  mes: string,
  errorCode: number,
  trustType: string,
  checkTrustPallets: boolean,
  trustPallets: boolean,
  trust: boolean,
  data: IPalletOfTask[],
  disableRecalculation?: boolean,
  isOrderConfirm: boolean,
}

///

// Wares of taks
export interface IHttpAddWare {
  userid: number,
  barcode: string,
  pallet: string,
  dateOfProduction: Date,
  quantity: number,
  alcoMarks?: string[],
  controlMark?: string | string[],
  quantityMarks?: number,
  trust?: boolean,
  enteredQuantity?: number,
  vsdDivergenceDates?: any
}
export interface IHttpGetWaresOfTask {
  error: boolean,
  mes: string,
  errorCode: number,
  wares: IWaresOfConfirmationOrder[]
}

export interface IHttpGetWaresUnitList {
  error: boolean,
  mes: string,
  errorCode: number,
  data: {name: string, ratio: number, main: string}[]
}

export interface WaresPalletrRaws {
  ware: string,
  dateOfProduction: string,
  quantity: number,
  receipt: number,
  receiptUser: number
}
export interface IWaresPalletOfReceipt {
  pallet: string,
  ware: string,
  quantity: number,
  receipt: number,
  receiptUser: number,
  raws: WaresPalletrRaws[]
}
export interface IWareOfReceipt {
  ware: string,
  name: string,
  unitName: string,
  quantity: number,
  receipt: number,
  receiptMarks: number,
  collapse?: boolean,
  receiptUser: number,
  trustType: string,
  checkTrust: boolean,
  checkType: string,
  quantityMarks?: number,
  checkDocsDate: string,
  allowMarksDate: string,
  isAgregated?: boolean,
  isMercury: boolean,
  vsd: VSDRaw[],
  pallets: IWaresPalletOfReceipt[]
}
export interface IWaresOfConfirmationOrder {
  guid: string,
  type: string,
  number: string,
  dateReceipt: string
  wares: IWareOfReceipt[]
}

export interface IHttpCheckDateResponse {
  error: boolean,
  mes: string,
  errorCode: number,
  disallow: boolean,
  limit: boolean,
  daysOfStorage: number,
  vetData: string[],
  totalVolume?: number,
}

export interface ICheckDateRequest {
  userid: number,
  barcode: string,
  pallet: string,
  dateOfProduction: Date,
  quantity?: number,
  alcoMarks?: string[],
  trust?: boolean,
  totalVolume?: number
}

export interface IDateOfWare {
  disallow: boolean,
  limit: boolean,
  daysOfStorage: number,
  totalVolume?: number,
  vetData: string[]
}

export interface IDeleteWareRes {
  userid: number,
  barcode: string,
  pallet?: string,
  dateOfProduction?: string
}

// Alcohol
export interface IAlcoholWare {
  data: Date[],
  count: number,
  code: string,
  name: string,
}

export interface IStamp {
  code: string,
  name: string,
  quantity: number,
  alcohol: boolean,
  alcoCode: string,
  unit: {
    name: string,
    ratio: number
  },
  serialNumber: string,
  dateOfReceipt: Date,
  dateOfManufacture: Date,
  isAdded: boolean,
  status: string
}
export interface IHttpStamp {
  error: boolean,
  mes: string,
  errorCode: number,
  barcode: string,
  barcodetype: string,
  data: IStamp
}

/** @interface DiscrepanciesWare данные товара расхождения приемки. */
export interface DiscrepanciesWare {
  code: string,
  name: string,
  quantity: number,
  receipt: number,
  receiptUser: number,
  reasonCode: number,
  reasonName: string
}

/** @interface DiscrepanciesRow строка документа по которому есть расхождение приемки. */
export interface DiscrepanciesRow {
  guid: string,
  type: string,
  number: string,
  dateReceipt: string,
  wares: DiscrepanciesWare[]
}

/** @interface  HttpReceiptWaresDiscrepancies список товаров задания приемки, для установки причин расхождения. */
export interface HttpReceiptWaresDiscrepancies {
  error: boolean,
  mes: string,
  errorCode: number,
  rows: DiscrepanciesRow[]
}

/** @interface ReasonDiscrepancie причина расхождения принятого товара. */
export interface ReasonDiscrepancie {
  code: number,
  name: string
}

/** @interface HttpReasonsDiscrepancies список возможных причин расхождения принятого товара. */
export interface HttpReasonsDiscrepancies{
  error: boolean,
  mes: string,
  errorCode: number,
  rows: ReasonDiscrepancie[]
}

/**
 * @interface ReasonDiscrepancieRequest тело запроса на установку причины расхождения приемки по товару.
 */
export interface ReasonDiscrepancieRequest {
  userid: number,
  task: string,
  barcode: string,
  reason: number
}

/**
 * @interface ValuesOfWareDataForSending значения марок и общего веса для отправки.
 */
export interface ValuesOfWareDataForSending {
  quantityMarks: number,
  quantity: number
}

// pretension
export interface IParametersPretensionRequest {
  userid: number,
  docs: IDocWithParametersPretension[],
  parameters: IParamPretension[]
}

export interface IParametersPretensionResponce {
  error: boolean,
  errorCode: number,
  mess: '',
  rows?: IParamPretension[]
}

export interface IParamPretension {
  parameter: string,
  value: number
}

export interface IDocWithParametersPretension {
  guid: string,
  type: string
}

export interface IRouteAnomaliesResponseData {
  code: string,
  name: string,
  denyChanges: boolean
  requestPhoto: boolean
  palletReceived: boolean
}

export interface IHttpRouteAnomalieskResponse {
  error: boolean,
  mes: string,
  errorCode: number,
  routes: IRouteAnomaliesResponseData[]
  pallets: IRouteAnomaliesResponseData[]
}


export interface IRouteAnomaly {
  route: string,
  seal: string
  anomaly: string
}

export interface IHttpResponse {
  error: boolean;
  mes: string;
  errorCode: number;
}

export enum ConfirmationType {
  provider = 'NAME',
  confirmation = 'NUMBER',
  nomenclature = 'BARCODE',
  routeList = 'ROUTE',
  alcohol = 'TTN',
  combinate = 'NAME_TODAY',
  none = ''
}

export interface IPrintPalletTask {
  userid: number,
  task: string,
  barcode: string,
  printerGuid: string
}

export interface VSDRaw {
  are: string,
  dateOfProductionStart: string,
  dateOfProductionFinish: string,
  quantity: number,
  receipt: number,
}
