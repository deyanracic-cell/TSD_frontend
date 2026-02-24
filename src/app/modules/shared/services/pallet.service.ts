import { Injectable } from '@angular/core';

import { RestService } from './rest.service';
import { UrlModels } from '../../../models/urls.model';

import { Observable } from 'rxjs/Observable';
import {Md5} from "ts-md5";


@Injectable()
export class PalletService {
  private _typeChanging: any;
  private _wares: any;
  private _pallet: any;
  private _goalPallet: any;
  private _quantity: number;
  private _site: any;

  private _success: string;

  constructor(
    private _restService: RestService
  ) {
    this._typeChanging = {
      relocate: 'relocate',
      delete: 'delete',
      cerrection: 'correction'
    };
  }

  get success(): string { return this._success; }
  set success(value: string) { this._success = value; }

  set additionalPalletInfo(value: any) { this._pallet.additionalInfoPallet = value; }

  set site(value: any) { this._site = value; }
  get site(): any { return this._site; }

  get wares(): any { return this._wares; }
  set wares(value: any) { this._wares = value; }

  get pallet(): any { return this._pallet; }
  set pallet(value: any) { this._pallet = value; }

  get goalPallet(): any { return this._goalPallet; }
  set goalPallet(value: any) { this._goalPallet = value; }

  get quantity(): number { return this._quantity; }
  set quantity(value: number) { this._quantity = value; }

  /**
   * Перемещение товара с паллеты на паллету.
   * @param wares - список товара
   * @param palletBarcode - штрихкод паллеты с которой идет перемещение
   * @param palletGoal - штрихкод паллеты-цели
   * @param quantity - количество товара
   * @returns {any|any}
   */
  public fromPalletToPallet(
    wares: any,
    palletBarcode: string,
    palletGoal: string,
    quantity: number,
    hash = false
  ): Observable<any> {
    let params: any = {
      userId: this._restService.auth.id,
      barcode: palletBarcode,
      typeChanging: this._typeChanging.relocate,
      waresSet: this.prepareToSendWares(wares, quantity, palletGoal, wares.bestbeforedate)
    };
    if (hash) {
      const hash = Md5.hashStr(JSON.stringify(params));
      params['key'] = hash;
    }
    return this._restService.post(UrlModels.apiWorkWithPallet, params);
  }

  /**
   * Метод перемещает паллету на выбранное место в ряду местоположения
   * @param palletBarcode - шк паллеты
   * @param siteBarcode - шк местоположения
   * @param position - позиция в ряду, куда будет перемещена паллета
   * @returns {any|any}
   */
  public movePalletToRowInSite(palletBarcode: string, siteBarcode: string, position: number, hash = false): Observable<any> {
    let params: any = {
      barcode: palletBarcode,
      moveToMP: siteBarcode,
      position: position,
      userId: this._restService.auth.id
    };
    if (hash) {
      const hash = Md5.hashStr(JSON.stringify(params));
      params['key'] = hash;
    }

    return this._restService.post(UrlModels.apiMovePalletInARowSingle, params);
  }

  /**
   * Перемещение товара с паллеты на паллету.
   * @param arrayOfWares - список товара
   * @param palletBarcode - штрихкод паллеты с которой идет перемещение
   * @returns {any|any}
   */
  public fromPalletToPalletPtP(
    arrayOfWares: any,
    palletBarcode: string,
    hash = false
  ): Observable<any> {
    let params: any = {
      userId: this._restService.auth.id,
      barcode: palletBarcode,
      typeChanging: this._typeChanging.relocate,
      waresSet: arrayOfWares

    };
    if (hash) {
      const hash = Md5.hashStr(JSON.stringify(params));
      params['key'] = hash;
    }

    return this._restService.post(UrlModels.apiWorkWithPallet, params);
  }

  /**
   * Метод возвращает дату производства товара с паллета.
   * @param barcode - штрихкод товара
   * @param waresSet - список товаров с паллета
   * @returns {any}
   */
  public getBestBeforeDate(barcode: any, waresSet: any): any {
    for (const item of waresSet) {
      if (item.waresCode === barcode.code) {
        return {
          error: false,
          bestBeforeDate: item.bestbeforedate
        };
      }
    }

    return {
      error: true,
      msg: 'Для данного товара не задана дата производства в 1С'
    };
  }

  /**
   * Перемещение всего товара с паллеты на паллету.
   * @param waresSet - список товара
   * @param palletBarcode - штрихкод паллеты - источника
   * @param palletGoal - штрихкод паллеты-цели
   * @returns {any|any}
   */
  public allFromPalletToPallet(
    waresSet: any,
    palletBarcode: string,
    palletGoal: string,
    hash = false
  ): Observable<any> {
    let params: any = {
      userid: this._restService.auth.id,
      barcode: palletBarcode,
      typeChanging: this._typeChanging.relocate,
      waresSet: this.prepareToSendWaresSet(waresSet, palletGoal)
    };
    if (hash) {
      const hash = Md5.hashStr(JSON.stringify(params));
      params['key'] = hash;
    }

    return this._restService
      .post(
        UrlModels.apiWorkWithPallet,
        params
      );
  }

  /**
   * Метод подготовливает товарную позицию для отправки на сервер.
   * @param wares - товарная позиция
   * @param quantity - количество
   * @param palletGoal - паллет, на который перемещяется позиция
   * @param bestBeforeDate - дата производства товара
   * @returns {any}
   */
  private prepareToSendWares(wares: any, quantity: number, palletGoal: string, bestBeforeDate = ''): any {
    const array: Array<any> = [];
    const resultWares: any = {
      WNAME: wares.name || wares.WNAME,
      customAmount: quantity,
      scannedBarcode: wares['barcode'] || '',
      WCODE: wares.code || wares.WCODE || wares.barcode,
      bestbeforedate: bestBeforeDate,
      selectedPallet: palletGoal
    };
    array.push(resultWares);

    return array;
  }

  /**
   * Метод подготавливает список товаров для отправки на сервер.
   * @param waresSet - список товара одного паллета
   * @param selectedPallet - ШК паллета-цели
   * @returns {any}
   */
  private prepareToSendWaresSet(waresSet: any, selectedPallet: string): Array<any> {
    const waresSetP: any = [];

    waresSet.forEach(function (item: any) {
      const waresItem: any = {
        WNAME: item.waresName,
        customAmount: item.quantity,
        scannedBarcode: '',
        WCODE: item.waresCode,
        bestbeforedate: item.bestbeforedate || '',
        selectedPallet: selectedPallet
      };

      waresSetP.push(waresItem);
    });

    return waresSetP;
  }

  /**
   * Перемещение товара с паллеты на товарное место.
   * @param mpBarcode - штрихкод места продажи
   * @param palletBarcode - штрихкод паллеты-источника
   * @param waresSet - товарная позиция
   * @param quantity - количество перемещаемой позиции
   * @param bestBeforeDate - дата производства товара
   * @returns {any|any}
   */
  public fromPalletToSideSale(
    mpBarcode: string,
    palletBarcode: string,
    waresSet: any,
    quantity: number,
    bestBeforeDate = '',
    hash = false
  ): Observable<any> {
    let params: any = {
      userid: this._restService.auth.id,
      mpbarcode: mpBarcode,
      palletbarcode: palletBarcode,
      waresSet: this.prepareToSendWares(waresSet, quantity, '', bestBeforeDate)
    };
    if (hash) {
      const hash = Md5.hashStr(JSON.stringify(params));
      params['key'] = hash;
    }

    return this._restService.post(UrlModels.apiWaresPallet, params);
  }

  /**
   * Перемещение товара с паллеты на товарное место.
   * @param mpBarcode - штрихкод места продажи
   * @param palletBarcode - штрихкод паллеты-источника
   * @param waresSet - товарная позиция
   * @returns {any|any}
   */
  public fromPalletToSideSaleCustom(
    mpBarcode: string,
    palletBarcode: string,
    waresSet: any,
    hash = false
  ): Observable<any> {
    let params: any = {
      userid: this._restService.auth.id,
      mpbarcode: mpBarcode,
      palletbarcode: palletBarcode,
      waresSet: waresSet
    };
    if (hash) {
      const hash = Md5.hashStr(JSON.stringify(params));
      params['key'] = hash;
    }

    return this._restService.post(UrlModels.apiWaresPallet, params);
  }

  /**
   * Перемещение всего товара с паллеты на товарное место.
   * @param mpBarcode - штрихкод места продажи
   * @param palletBarcode - штрихкод паллеты-источника
   * @param waresSet - товарная позиция
   * @returns {any|any}
   */
  public moveAllWaresFromPalletToSideSale(
    mpBarcode: string,
    palletBarcode: string,
    waresSet: any,
    hash = false
  ): Observable<any> {
    let params: any = {
      userid: this._restService.auth.id,
      mpbarcode: mpBarcode,
      palletbarcode: palletBarcode,
      waresSet: waresSet
    };
    if (hash) {
      const hash = Md5.hashStr(JSON.stringify(params));
      params['key'] = hash;
    }

    return this._restService.post(UrlModels.apiWaresPallet, params);
  }

  /**
   * Метод перемещает товар с приемки на паллету
   * @param palletBarcode - шк паллеты
   * @param mpbarcode - шк местоположения
   * @param waresSet - массив товаров
   * @returns {any|any}
   */
  moveFromOutsideToPallet(palletBarcode: string, mpbarcode: string, waresSet: Array<any>, emptyPallet = false, hash = false): Observable<any> {
    let params: Object;

    if (emptyPallet) {
      params = {
        userid: this._restService.auth.id,
        type: 'PFREE',
        barcode: palletBarcode,
        emptyPallet: true
      };
    } else {
      params = {
        userid: this._restService.auth.id,
        type: 'PFREE',
        barcode: palletBarcode,
        mpbarcode: mpbarcode,
        waresSet: waresSet
      };
    }
    if (hash) {
      const hash = Md5.hashStr(JSON.stringify(params));
      params['key'] = hash;
    }

    return this._restService
      .post(UrlModels.apiCreatePallet, params);
  }

  private prepareToSendWaresSetFromOutside(waresSet: Array<any>): Array<any> {
    const resultArray: Array<any> = [];
    const date: Date = new Date();
    date.setFullYear(date.getFullYear() - 1);

    for (const item of waresSet) {
      // TODO переделать на настоящее дерьмо, когда будет время
      resultArray.push({
        wcode: item.code,
        quantity: item.amount,
        createDate: date
      });
    }

    return resultArray;
  }

  /**
   * Метод возвращает полную информацию о паллете и товаре на нем.
   * @param barcode
   * @returns {any}
   */
  public getPalletInfo(barcode: string): Observable<any> {
    const params: any = {
      barcode: barcode,
      controller: 'barcode'
    };

    return this._restService
      .get(
        UrlModels.apiPallet.replace(':controller', 'barcode/' + barcode),
        params
      );
  }

  /**
   * @description Метод изменяет состав паллеты.
   * @param {Array<any>} waresSet - список товара для корректировки
   *
   * @description <b>waresSet object</b> has to have next data:
   *
   * @description customAmount - количество товара на паллете
   * @description WCODE - код товара
   * @description bestbeforedate - дата производства
   *
   * @param {string} palletBarcode - ШК паллеты
   * @returns {Observable<any>}
   */
  public correctPalletConsist(waresSet: Array<any>, palletBarcode: string, hash = false): Observable<any> {
    let params: Object = {
      userId: this._restService.auth.id,
      barcode: palletBarcode,
      typeChanging: 'correction',
      waresSet: waresSet
    };
    if (hash) {
      const hash = Md5.hashStr(JSON.stringify(params));
      params['key'] = hash;
    }

    return this._restService.post(UrlModels.apiWorkWithPallet, params);
  }

  /**
   * Метод возвращает ШК вируальной паллеты местоположения для данного местоположения.
   *
   * @param barcode - штрихкод места продажи
   * @returns {any}
   */
  public getPalletBarcode(barcode: string): Observable<any> {
    const url: string = this._restService._1c + '/mp/pallet/rack';

    const params: Object = {
      sitebarcode: barcode
    };

    return this._restService.get(url, params);
  }

  /**
   * Метод возвращает корзину для "лишних" товаров найденных на паллете.
   *
   * @returns {Observable<any>}
   */
  public getTrashbinForWaresOnPallet(): Observable<any> {
    const url: string = this._restService._1c + '/order/pallet/basket';

    return this._restService.get(url, {});
  }

  public getPalletBarcodeOfSideSale(barcode: string): Observable<any> {
    const params: Object = {
      sitebarcode: barcode
    };

    return this._restService.get(UrlModels.urlGetPalletBarcodeOfSideSale, params);
  }
}
