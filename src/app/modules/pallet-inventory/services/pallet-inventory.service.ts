import { Injectable } from '@angular/core';

import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs/Observable';
import {UrlModels} from "../../../models/urls.model";

@Injectable()
export class PalletInventoryService {

  private startTime: any;

  private _pallet: any;
  get pallet(): any { return this._pallet; }
  set pallet(value: any) { this._pallet = value; }

  private _sideSale: any;
  get sideSale(): any { return this._sideSale; }
  set sideSale(value: any) { this._sideSale = value; }

  private _waresArray: Array<any>;
  get waresArray(): Array<any> { return this._waresArray; }
  set waresArray(value: Array<any>) {
    this._waresArray = value;
  }

  private _waresArrayFromTaskService: Array<Object>;
  get waresArrayFromTaskService(): Array<Object> { return this._waresArrayFromTaskService; }
  set waresArrayFromTaskService(value: Array<Object>) { this._waresArrayFromTaskService = value; }

  private _trashWaresArray: Array<any>;
  get trashWaresArray(): Array<any> { return this._trashWaresArray; }
  set trashWaresArray(value: Array<any>) { this._trashWaresArray = value; }
  public pushItem(item: Object): void { this._trashWaresArray.push(item); }

  constructor(
    private restService: RestService
  ) {
    this._trashWaresArray = [];
    this._waresArrayFromTaskService = []
  }

  public createWaresArrayFromPallet(array: Array<any>): void {
    this.startTime = new Date();

    const tArray: Array<any> = [];

    for (const item of array) {
      const chunk: Object = {
        name: item.waresName,
        supposed: item.quantity,
        actually: this.getActuallyAmountOfWaresOnPallet(item['waresCode']),
        code: item.waresCode,
        bestBeforeDate: item.bestbeforedate,
        weightbarcode: item.weightbarcode,
        scannedBarcode: item.barcode || item.scannedBarcode || ''
      };

      tArray.push(chunk);
    }

    this._waresArray = tArray;
  }

  private getActuallyAmountOfWaresOnPallet(code: number): number {
    for (const item of this.waresArrayFromTaskService) {
      if (item['waresid'] === code) {
        return item['quantity'];
      }
    }

    return 0;
  }

  public createWaresArrayFromSidesale(array: Array<any>): void {

  }

  public getWaresDataFrom(code: number): Object {
    for (const item of this._waresArray) {
      if (item['code'] === code) {
        return item;
      }
    }

    return null;
  }

  public changeWaresInArray(code: number, amount: number, switcher = true): boolean {
    const wares: Object = this.getWaresDataFrom(code);

    if (wares !== null) {
      if (switcher) {
         wares['actually'] = wares['actually'] + amount
      } else {
         wares['actually'] = amount
      }
      // if (amount === 1 && !wares['weightbarcode']) {
      //   wares['actually'] += 1;
      // } else if (wares['weightbarcode']) {
      //   // wares['actually'] = wares['actually']+ amount;
      //   wares['actually'] = amount;
      // } else {
      //   wares['actually'] = amount;
      // }
      return true;
    } else {
      return false;
    }
  }

  public addWaresToArray(wares: Object, amount: number): void {
    const chunk: Object = {
      name: wares['name'],
      supposed: 0,
      actually: amount,
      code: wares['waresCode'] || wares['code'],
      bestBeforeDate: wares['bestbeforedate'] || new Date(),
      scannedBarcode: wares['barcode'] || wares['scannedBarcode'] || ''
    };

    this._waresArray.push(chunk);
  }

  /**
   * Метод делает запрос в 1С на создание даты начала и конца выверки паллета.
   * @returns {any|any}
   */
  public sendTime(): Observable<any> {
    const url = 'service1c/pallet/check';

    const params: Object = {
      barcode: this._pallet.barcode,
      userID: this.restService.auth.id,
      startTime: this.startTime,
      endTime: new Date()
    };

    return this.restService.post(url, params);
  }

  public deleteFromPallet(data):Observable<any> {
    return this.restService.post(UrlModels.apiDeleteWaresFromTask, data)
  }
}
