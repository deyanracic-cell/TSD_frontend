export interface BarcodeWare {
  name: string
  code: string
  producerName: string
  mpp: number
  plu: number
  segment: string
  unit: {
    name: string
    ratio: number
  }
  waresType: string
}
