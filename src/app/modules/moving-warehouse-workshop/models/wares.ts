export interface IWareData {
    code: string,
    name: string,
    waresClass: string,
    quantity: number,
    weightbarcode: boolean,
    alcohol: boolean,
    compoundAlcohol: boolean,
    compound?: ICompoundWareItem[],
    markedWare?: boolean,
    markedWareDisable?: boolean,
    replenishment: boolean,
    withdrawalDate: string,
    isMercury?: boolean,
    vsd?: [{
      ware: string,
      dateOfProductionStart: string,
      dateOfProductionFinish: string,
      quantity: number,
    }],
  markedProductionType?: {
      code: string,
      name: string
    }

    unit: {
        name: string,
        ratio: number,
        main: string
    }
}

export interface ICompoundWareItem {
  code: string,
  name: string,
  count: number
}
export interface IHttpWares {
  error: boolean,
  mes: string,
  errorCode: number,
  barcode: string,
  barcodetype: string,
  data: IWareData
}


