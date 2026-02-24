export interface IResponceHeader {
  error: boolean,
  mes: string,
  errorCode: number
}

export interface IResponceHeaderV2 {
  error: boolean,
  mes: string,
  errorCode: number
  mainstream: string,
  mainstreamCode: string,
}

export interface Segments extends IResponceHeaderV2 {
  data: Segment[];
}

export interface IResponceTask extends IResponceHeader {
  SIMPLEINVENTORYOFOPERBAL: Docs
}

interface Docs {
  name: string,
  quantity: number
  tasks: Task[]
}

interface Task {
  guid: string,
  status: string,
  name: string,
  num: string,
  date: string
  recalculation: string,
  segments: Segment[]
}

export interface SegmentCode {
  segmentCode: string
}

export interface Segment {
  segmentCode: string,
  segmentName: string,
  wareCode: string,
  select: boolean
}

export interface ITask extends IResponceHeader {
  num: string,
  date: string,
  status: string,
  guid: string,
  type: string,
  object: IObject,
  docs: IDoc[],
  wares: []
}

interface IDoc {
  guid: string,
  type: string,
  name: string,
  partnerName: string
}

interface IObject {
  position: string,
  positionBarcode: string,
  palletBarcode: string
}

export interface IRecalculation extends IResponceHeader {
  number: number,
  date: string,
  rows: IRow[]
}

export interface IRow {
  quantity: number,
  quantitybal: number,
  quantitydiff: number,
  quantitydiffАВS: number,
  percentdiff: number
  closed: boolean,
  visible: boolean,
  quantityControlMarks: number,
  wares: IWares,
  unit: IUnit
}

interface IWares {
  code: string,
  compoundAlcohol: boolean,
  name: string
}

interface IUnit {
  name: string,
  ratio: number
}

export interface IBarcodeInfoWare {
  code: string
  name: string
  quantity: number
  alcohol: boolean
  compoundAlcohol: boolean
  isMercury?: boolean
  markedWare?: boolean
  markedWareDisable?: boolean
  recycle?: boolean
  replenishment?: boolean
  unit?: {
      name: string
      ratio: number
      main: string
  }
  waresClass?: string
  weightbarcode?: boolean
  withdrawalDate?: string
  pieceWeight?: boolean
}
