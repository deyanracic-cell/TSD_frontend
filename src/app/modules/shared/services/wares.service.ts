import { Injectable } from '@angular/core';

import { RestService } from './rest.service';
import { UrlModels } from '../../../models/urls.model';

import { Observable } from 'rxjs/Observable';

@Injectable()
export class WaresService {

    private _noPrice: boolean;
    get noPrice(): boolean { return this._noPrice; }
    set noPrice(value: boolean) { this._noPrice = value; }

    private _noWares: boolean;
    get noWares(): boolean { return this._noWares; }
    set noWares(value: boolean) { this._noWares = value; }

    private _wares: any;
    get wares(): any { return this._wares; }
    set wares(value: any) { this._wares = value; }
    get barcode(): string { return this._wares.barcode; }
    set barcode(value: string) { this._wares.barcode = value; }

    private _barcodePrice: number;
    get barcodePrice(): number { return this._barcodePrice; }
    set barcodePrice(value: number) { this._barcodePrice = value; }

    private _barcodeWares: number;
    get barcodeWares(): number { return this._barcodeWares; }
    set barcodeWares(value: number) { this._barcodeWares = value; }

    private _price: number;
    get price(): number { return this._price; }
    set price(value: number) { this._price = value; }

    private _waresBuyerInfo: any;
    get waresBuyerInfo(): any { return this._waresBuyerInfo }
    set waresBuyerInfo(value: any) { this._waresBuyerInfo = value; }

    private _errorPrice: boolean;
    get errorPrice(): boolean { return this._errorPrice }
    set errorPrice(value: boolean) { this._errorPrice = value }

    constructor(
        private _restService: RestService
    ) {
        this._noPrice = false;
        this._noWares = false;
        this._barcodePrice = 0;
        this._barcodeWares = 0;
        this._price = 0;
    }

    /**
     * Метод возвращает список товароов из задания.
     * @param taskid - номер задания
     * @returns {any}
     */
    public getList(taskid: number): Observable<any> {
        const params: Object = {
            controller: taskid.toString(),
            taskid: taskid
        };

        return this._restService
            .get(UrlModels.apiWares, params);
    }

    public setWaresInfo( code, visualface, visualdepth, capacity): Observable<any> {
        const params: Object = {
            code: code,
            visualface: visualface,
            // visualdepth: visualdepth,
            capacity: capacity
        };

        return this._restService.get(UrlModels.apiSetWaresInfo$, params);
    }

    /**
     * Метод добавляет товар или изменяет информацию по нему.
     * @param taskid - номер задания
     * @param waresid - код товара
     * @param quantity - количество товара в задании
     * @param noPrice - есть ли ценник
     * @param noWares - есть ли сам товар
     * @param barcodePrice - ?штрихкод ценника
     * @param barcodeWares - ?штрихкод товара
     * @param price - ?цена
     * @param errorPrice - ?отличается ли цена товара от цены ценника
     * @returns {Observable|any}
     */
    public addInTable(taskid: number,
                      waresid: number,
                      quantity: number,
                      noPrice = false,
                      noWares = false,
                      barcodePrice = 0,
                      barcodeWares = 0,
                      price = 0,
                      errorPrice = false): Observable<any> {
        const params: Object = {
            controller: 'change',
            taskid: taskid,
            waresid: waresid,
            quantity: quantity,
            noPrice: noPrice,
            noWares: noWares,
            errorPrice: errorPrice,
        };

        if (barcodePrice !== 0) {
          params['barcodePrice'] = barcodePrice;
        }

        if (barcodeWares !== 0) {
            params['barcodeWares'] = barcodeWares;
        } else if (this._wares && this._wares.barcode && this._wares.barcode !== params['waresid']) {
            params['barcodeWares'] = this._wares.barcode;
        }

        if (price !== 0) {
            params['price'] = price;
        }

        return this._restService.post(UrlModels.apiWares, params);
    }

    /**
     * Метод удаляет номенклатуру из списка товаров в задании.
     * @param taskid - номер задания
     * @param waresid - код товара
     * @param shelfLife - срок годности
     * @returns {Observable|any}
     */
    public delFromTable(taskid: number, waresid: string, shelfLife?: Date): Observable<any> {
        const params: Object = {
            controller: 'del',
            taskid: taskid,
            waresid: waresid,
            shelfLife
        };

        return this._restService.post(UrlModels.apiWares, params);
    }

  /**
   * Метод устанавливающий дату документа.
   * @param taskid - номер задания
   * @param date - время и дата создание документа
   */
    public setDate(taskid: number, date: string): Observable<any> {
        const params: Object = {
            taskid: taskid,
            endTime: date
        };
         return this._restService.put(UrlModels.apiSaveTime.replace('{taskid}', taskid.toString()), params);
  }

}
