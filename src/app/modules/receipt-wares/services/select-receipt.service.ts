import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})

export class SelectReceiptServicec {

  numberReceipt = ''

  get getNumberReceipt(): string {
    return this.numberReceipt
  }
  set selectReceipt(numberReceipt: string){
    this.numberReceipt = numberReceipt
  }
}
