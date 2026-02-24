import { Injectable } from '@angular/core';
import { RestService } from "../../shared/services/rest.service";
import { BarcodeInfoWare, IMoveWares, IWare, IWares, ScannedBarcodeInfo } from "../models/ware/move-wares";

@Injectable({
  providedIn: 'root'
})
export class StoreWareService {

  scanMode: 'flow' | 'nonFlow' = 'nonFlow';

  scannedMercuryWare: IWare = null;
  scannedWare: BarcodeInfoWare = null;
  alienWares: IWares[] = [];
  allWares: IWares[] = [];
  saveAllWares: IWares[] = [];
  tableTitle: string;
  lastWaresPalet = []
  allWaresCodeInPallet = []
  flag: string;
  waresOutPallet = []
  saveWaresBySites: { site: string, wares: IWare[] }[] = [];

  internalMoveWares: IMoveWares = {
    guid: '',
    number: '',
    palletBarCode: '',
    status: '',
    type: 'INTERNALMOVEWARES',
    waresSet: [],
    wares: []
  };
  scannedSite: ScannedBarcodeInfo = { sitecode: '', barcode: '', barcodeOfsite: '', palletBarcode: '' };
  save_barcodeOfsite: string;

  constructor(private rest: RestService) {
  }

  updateAllWares() {
    this.allWares = [...this.alienWares, ...this.internalMoveWares.wares];
  }

  palletCodeSelection() {
    if (this.save_barcodeOfsite !== this.scannedSite.barcode) {
      this.scannedSite.barcodeOfsite = ''
    }
    this.save_barcodeOfsite = this.scannedSite.barcode

    // this.store.scannedSite.barcodeOfsite - штрихкод виртуальной палеты, заполнен только для места продажи
    // this.store.scannedSit.barcode - штрихкод палеты
    return this.scannedSite.barcodeOfsite ?
              this.scannedSite.barcodeOfsite : this.scannedSite.barcode
  }

  updateWare(updatedWare: IWare) {
    this.internalMoveWares.wares.find(waresItem => {
      if (waresItem.data.waresCode === updatedWare.waresCode) {
        waresItem.data.quantityData = updatedWare.quantityData;
        return true;
      }
    })
  }

  updateAlienWares(updatedWare: IWare) {
    this.alienWares.forEach(waresItem => {
      if (waresItem.data.waresCode === updatedWare.waresCode) {
        waresItem.data.quantityData = updatedWare.quantityData;
      }
    })
  }

  updateWareSet(updatedWare: IWare) {
    this.internalMoveWares.waresSet.find(waresItem => {
      if (waresItem.waresCode === updatedWare.waresCode) {
        waresItem.quantityData = updatedWare.quantityData;
        return true;
      }
    })
  }

  clearAlienWares(): void {
    this.alienWares.splice(0, this.alienWares.length);
  }

  moveToFirst(a: { data: IWare, collapse: boolean }, b: { data: IWare, collapse: boolean }, wareCode: string) {
    return a.data.waresCode === wareCode ? -1 : b.data.waresCode === wareCode ? 1 : 0;
  }

}
