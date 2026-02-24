export interface Ware {
    barcodePrice: string
    barcodeWares: string
    isWeightWares: boolean
    noPrice: boolean
    noWares: boolean
    price: number
    quantity: number
    waresid: string
    waresname: string
    shelfLife: Date
}

export interface FreshCheckData {
    shelfLife: Date,
    expiratioShelfLifeFlag: boolean,
    shelfLifeInDays: number,
		expirationDateFreshness: Date,
		expirationDateOfWithdrawal: Date,
		expirationDateFreshnessFlag: boolean,
		expirationDateOfWithdrawalFlag: boolean
}


export interface DataPickerResult {
  error: boolean,
  message: string,
  messageColor: 'green' | 'orange',
  shelfLife: Date,
}
