
export interface IBoxInfo {
  boxBarcode: string
  isRemoved: boolean
  count: number
  removedCount: number
}

export interface IWare {
  waresCode: string
  waresName: string
  unitName: string
  rows: IBoxInfo[]
}

export class Ware implements IWare {

  waresCode: string
  waresName: string
  unitName: string
  rows: IBoxInfo[]

  constructor({waresCode, waresName, unitName, rows}: IWare) {
    [
      this.waresName,
      this.waresCode,
      this.unitName,
      this.rows
    ] = [
      waresName,
      waresCode,
      unitName,
      rows.filter(({count}) => count > 0)
    ]
  }

}
