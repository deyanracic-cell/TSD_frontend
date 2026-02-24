
/**
 * Данные документа кейтеринга.
 */
export interface DocumentCatering {
  type: string,
  guid: string,
  number: string
}

/**
 * Данные документа кейтеринга в формате ответа rest api.
 */
export interface HttpDocumentCatering {
  error: boolean,
  mes: string,
  errorCode: number,
  data?: DocumentCatering
}


/**
 * Товар строки кейтеринга.
 */
export interface CateringWare {
  code: string,
  name: string,
  unitName: string,
  quantity: number
}

/**
 * Строки кейтеринга в формате ответа rest api.
 */
export interface HttpCateringRows {
  error: boolean,
  mes: string,
  errorCode: number,
  data?: {
    wares: CateringWare[]
  }
}

/**
 * Данные товара в том виде, который возвращает метод api barcodeinfo.
 */
export interface BarcodeInfoWare {
  code: string,
  name: string,
  quantity: number,
  alcohol: boolean,
  compoundAlcohol: boolean,
  isMercury?: boolean,
  markedWare?: boolean,
  markedWareDisable?: boolean,
  recycle?: boolean,
  replenishment?: boolean,
  unit?: {
    name: string,
    ratio: number,
    main: string
  },
  waresClass?: string,
  weightbarcode?: boolean,
  withdrawalDate?: string,
  pieceWeight?: boolean
}
