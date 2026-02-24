export interface Wares {
  wares: waresInfo[]
}

export interface waresInfo {
  waresname: string,
  waresid: string,
  quantity: number,
  mark: string,
  unitName: string,
  volume: number,
  productionDate: string,
  barcodetype: string,
  lineNumber: number
}
