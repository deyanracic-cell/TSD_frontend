import { Injectable } from '@angular/core';
import { BarcodeInfoWare, CateringWare, DocumentCatering } from '../models/catering';

@Injectable({
  providedIn: 'root'
})
export class CateringStoreService {

  document: DocumentCatering = null          // данные документа кейтеринга
  wares: CateringWare[] = []                 // товары кейтеринга
  scannedWare: BarcodeInfoWare = null        // данные просканированного товара
  quantityLimit = 60                         // лимит товара при не поточном сканировании

  scanMode: 'flow' | 'nonFlow' = 'flow'

  constructor() {
  }

  changeScanMode(): void {
    this.scanMode = (this.scanMode === 'flow' ? 'nonFlow' : 'flow')
  }

  get scanModeName(): string {
    return (this.scanMode === 'flow' ? 'Поточный' : 'Не поточный')
  }

  /**
   * Номер документа кейтеринга.
   */
  get documentNumber(): string {
    return (this.document ? this.document.number : '')
  }

}
