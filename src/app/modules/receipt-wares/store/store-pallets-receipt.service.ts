import { Injectable } from '@angular/core';
import {IHttpConfirmationOrderList} from "../models/receipt";

@Injectable({
  providedIn: 'root'
})
export class StorePalletsReceiptService {

  _isScannedByPallet = true;
  _selectedPallets: string[] = []
  countCheck = 0
  codeTTH: string[] = []

  get isScannedByPallet(): boolean{
    return this._isScannedByPallet
  }
  set isScannedByPallet(isScannedByPallet: boolean){
    this._isScannedByPallet = isScannedByPallet
  }

  get getCountCheck(): number {
    return this.countCheck
  }

  set setCountCheck(num: number) {
    if (this.countCheck === 0 || num === 0) {
      this.countCheck = num
    } else {
      this.countCheck += num
    }
  }

  checkCount(res: IHttpConfirmationOrderList): number {
    return res.data
      .reduce((acc, order) => acc.concat(order.rows), [])
      .filter(row => row.check).length;
  }

  checkDuplCodeTTH(code: string): boolean {
    if (this.codeTTH.includes(code)) {
      return false;
    } else {
      this.codeTTH.push(code);
      return true;
    }
  }

  set resetCodesTTH(codes: string[]) {
    this.codeTTH = codes;
  }

  get selectedPallets(): string[]{
    return this._selectedPallets
  }
  set selectedPallets(selectedPallets: string[]){
    this._selectedPallets = selectedPallets
  }
  addPallet(pallet: string) {
    if (this.selectedPallets.indexOf(pallet) === -1) {
      this.selectedPallets.push(pallet)
    }
  }


  clearPalletsStates() {
    this.isScannedByPallet = null;
    this.selectedPallets = [];
  }

}
