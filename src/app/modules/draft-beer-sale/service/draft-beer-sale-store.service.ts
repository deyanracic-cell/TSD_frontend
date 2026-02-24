import { Injectable } from '@angular/core'
import { BarcodeInfoWare, waresInfo } from '../interfaces/ware.interface'

@Injectable({
    providedIn: 'root',
})
export class DraftBeerSaleStore {
    scannedWare: BarcodeInfoWare = null

    constructor() {}
}
