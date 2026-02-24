export interface WareInterface {
  waresid: string,
  waresname: string,
  quantity: number,
  price: number,
  barcodePrice: string,
  barcodeWares: string,
  noPrice: boolean,
  noWares: boolean,
  errorPrice: boolean,
  shelfLife: string,
  isWeightWares: boolean,
  unitName: string
}

export interface DeviceInfoInterface {
  model: string,
  brand: string,
  UID: string,
}
