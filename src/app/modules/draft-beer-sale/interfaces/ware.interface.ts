export interface Wares {
    wares: waresInfo[]
}

export interface waresInfo {
    waresname: string
    id: string
    code: string
    quantity: number
    volume: number
    barcode: string
}
export interface BarcodeInfoWare {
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
