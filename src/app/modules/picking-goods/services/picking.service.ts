import { Injectable } from '@angular/core';

import { Subject, Observable } from 'rxjs/Rx';

import { BarcodeService } from '../../shared/services/barcode.service';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { Controllers } from '../classes/controllers';

@Injectable()
/**
 * Сервис для отборки товара
 */
export class PickingService {

  /**
   * Активная ячейка обхода маршрута отборки
   */
  // private _activeMapChunk: number;

  /**
   * Номер документа автозаказа
   */
  private _documentNumber: string;

  /**
   * Список товаров из автозаказа
   */
  private _goodsList: Array<any>;

  /**
   * Виртуальный паллет для всех не найденных позиций
   */
  private _virtualPallet: any;
  get virtualPallet(): any      { return this._virtualPallet; }
  set virtualPallet(value: any) { this._virtualPallet = value; }

  private _document: Object;
  get doc(): Object { return this._document; }
  set documentNumber(value: number) { this._document['number'] = value; }
  set documentOrder(value: number) { this._document['order'] = value; }
  set documentAz(value: number) { this._document['az'] = value; }

  private _palletPA: Object;
  get palletPA(): Object { return this._palletPA; }
  set codePA(value: number) { this._palletPA['code'] = value; }
  get codePA(): number { return this._palletPA['code']; }
  set barcodePA(value: number) { this._palletPA['barcode'] = value; }
  get barcodePA(): number { return this._palletPA['barcode']; }

  /**
   * Маршрут обхода для отборки позиций.
   */
  private _mapper: any;

  // переменные для функционирования интерфейса в общем
  private countStatus: Subject<number>;

  constructor(
    private barcodeService: BarcodeService,
    private restService: RestService
  ) {
    this.initService();
  }

/**
 * Метод-инициализатор сервиса отборки.
 */
public initService(): void {
  this._document = {
    number: 0,
    order: 0,
    az: 0
  };
  this._palletPA = {
    code: 0,
    barcode: ''
  };
  this._mapper = {
    map: [],
    activeChunk: 0
  };

  this._goodsList = [];
  // this._activeMapChunk = 0;

  this.countStatus = <Subject<number>> new Subject();
}

  public clearGoodsList(): void {
    this._goodsList = [];
  }

  get activeChunk(): number      { return this._mapper.activeChunk; }
  set activeChunk(value: number) { this._mapper.activeChunk = value; }

  get activeMap(): Object {
    if (this._mapper.activeChunk >= this._mapper.map.length || this._mapper.map.length === 0) {
      return null;
    } else {
      return this._mapper.map[this._mapper.activeChunk];
    }
  }

  get map(): any { return this._mapper.map; }
  public incrementMap(): void { this._mapper.activeChunk++; }
  public setDefaultMap(): void { this._mapper.activeChunk = 0; }

  public getVirtualPallet(): Observable<any> {
    return this.restService.get(UrlModels.apiGetPalletTrashbin);
  }

  /**
   * Метод распарсивает строку товара из заказа и возвращает массив объектов с полями:
   * {позиция, количество}
   * Так же он заполняет реквизит номера документа для сервиса.
   * @param qrCode - строка из заказа (QR-code)
   * @returns {Array<any>}
   */
  public parseQRCode(qr: string): Array<any> {
    const qrCode = this.getDecodeString(qr);
    let parseQR: Array<Object>;

    if (qrCode.substring(0, 16) === '0000000000000000') { // значит это автозаказ
      this._document['az'] = qrCode.substring(17, qrCode.length).substring(0, 17); // номер документа заказа из автозаказа

      parseQR = this.parseWares(qrCode.substring(34, qrCode.length));
    }

    return parseQR;
  }

  /**
   * Метод-декодер сообщения из QR-кода
   * @param str - строка QR-кода
   * @returns {any}
   */
  private getDecodeString(str: string): string {
    return window['untip'](str);
  }

  /**
   * Метод распарсиват товарные позиции и заполняет массив товаров с наименованием
   * позиции и с количеством товара
   * @param waresString - строка с закодированным товаром
   */
  private parseWares(waresString: string): Array<any> {
    const array: Array<any> = [];

    while (waresString !== '') {
      const wares = {
        code: waresString.substring(0, 7),
        amount: parseFloat(waresString.substring(7, 14) + ',' + waresString.substring(14, 17))
      };

      array.push(wares);
      waresString = waresString.substring(17, waresString.length);
    }

    return array;
  }

  /**
   * Метод забирает информацию по каждой позиции из 1С и модифицирует список товара.
   * @returns {any}
   */
  public createListOrderedGoods(array: Array<Object>): void {
    if (Object.keys(array).length !== 0) {
      let idx = 1;
      for (const item of array) {
        const code: number = item['waresCode'] || parseInt(item['code'], 10); // ??? почему 2 раза

        this.barcodeService
            .identifyBarcode(code)
            .subscribe(
              (res: any) => handleResponse(res, item, idx++, this),
              (err: any) => console.error(err)
            );
      }
    }

    function handleResponse(response: Object, item: Object, num: number, self: any): void {
      let elem: Object;
      elem = response['data'];
      elem['order'] = item['amount'] || item['waresCount'];

      self._goodsList.push(elem);
      self.countStatus.next(num);
    }
  }

  /**
   * Метод, приводящий данные из 1С к виду, который нужен приложению
   * @param rawData - "сырые данные из 1С"
   * @returns {any}
   */
  public createMapper(rawData: Array<any>): void {
    let map: Array<any> = [];
    this._goodsList = this.fillGoodsList(rawData);
    this._mapper.activeChunk = 0;
    for (const item of rawData) {
      map = map.concat(this.getOrderMapOfTheWares(item));
    }

    map.sort(this.sortFunctionForMapper);

    this._mapper.map = map;
  }

  private fillGoodsList(data: Array<any>): Array<Object> {
    const array: Array<Object> = [];

    for (const item of data) {
      array.push({
        code: item.waresCode,
        amount: item.waresCount
      });
    }

    return array;
  }

  /**
   * Метод, приводящий данные из 1С к виду, который нужен приложению
   * @param rawData - "сырые данные из 1С"
   * @returns {any}
   */
  public createMapperWithDataFrom1S(rawData: Array<any>): void {
    let map: Array<any> = [];
    this._goodsList = this.fillGoodsList(rawData);

    for (const item of rawData) {
      map = map.concat(this.getOrderMapOfTheWares(item));
    }

    map.sort(this.sortFunctionForMapper);

    this._mapper.mp = map;
  }

  private sortFunctionForMapper(a: Object, b: Object): number {
    if (a['siteName'] > b['siteName']) {
      return 1;
    } else if (a['siteName'] < b['siteName']) {
      return -1;
    } else {
      return 0;
    }
  }

  /**
   * Метод возвращает массив для отборки определенной номенклатуры с самыми старыми сроками.
   * @param wares - объект, в котором зашиты данные номенклатуры и массив паллет
   * @returns {Array<any>}
   */
  private getOrderMapOfTheWares(wares: any): Array<Object> {
    const array: Array<Object> = [];

    wares.pallets.sort(this.sortFunctionForPallets);

    let orderFrom1S: number = wares.waresCount - wares.waresGet;

    for (const item of wares.pallets) {
      const obj: Object = {};

      if (orderFrom1S > 0) {
        if (item['rest'] > 0) {
          if (item['rest'] > orderFrom1S) {
            obj['order'] = orderFrom1S;
            orderFrom1S = 0;
          } else if (item['rest'] <= orderFrom1S) {
            obj['order'] = item['rest'];
            orderFrom1S = orderFrom1S - item['rest'];
          }
        } else {
          continue;
        }
      } else {
        continue;
      }

      obj['name'] = wares.waresName;
      obj['code'] = wares.waresCode;
      obj['weightbarcode'] = wares.weightbarcode;

      obj['palletBarcode'] = item.palletBarcode;
      obj['palletCode'] = item.palletCode;
      obj['siteBarcode'] = item.siteBarcode;
      obj['siteName'] = item.siteCode;
      obj['createDate'] = item.dateCreate;

      array.push(obj);
    }

    return array;
  }

  /**
   * Метод для сортировки массива по возрастанию даты производства.
   * @param a первый паллет (объект)
   * @param b второй паллет (объект)
   * @returns {number}
   */
  private sortFunctionForPallets(a: Object, b: Object): number {
    const dateA: Date = new Date(a['createDate']);
    const dateB: Date = new Date(b['createDate']);

    if (dateA < dateB) {
      return 1;
    } else if (dateA > dateB) {
      return -1;
    } else {
      return 0;
    }
  }

  /**
   * Метод возвращает количество заказа для номенклатуры
   * @param code - код номенклатуры
   * @returns {number}
   */
  private getOrderAmount(code: number): number {
    for (const item of this._goodsList) {
      if (item.code === code) {
        return item.order || item.amount || item.waresCount;
      }
    }

    return 0;
  }

  /**
   * Метод возвращает счетчик для прогресс бара в приложении
   * @returns {Observable<number>}
   */
  public getCountStatusObs(): Observable<number> {
    return this.countStatus.asObservable();
  }

  // блок методов-запросов на сервер 1С

  /**
   * Метод создает задание.
   * @returns {Observable|any}
   */
  public create(): Observable<any> {
    const params: Object = {
      user: this.restService.auth.id,
      createNum: this.doc['az']
    };

    return this.restService
      .post(UrlModels.apiPickingGoods.replace(':controller', Controllers.create), params);
  }

  /**
   * Метод отмечает отобранный товар.
   * @param waresCode - код товара
   * @param amount - количество
   * @returns {any|any}
   */
  public move(waresCode: number, amount: number): Observable<any> {
    const params: Object = {
      user: this.restService.auth.id,
      Code: this._document['order'],
      data: [
        {
          wares: waresCode,
          get: amount
        }
      ]
    };

    return this.restService
      .post(UrlModels.apiPickingGoods.replace(':controller', Controllers.move), params);
  }

  /**
   * Завершить работу с заказом.
   * @returns {any|any}
   */
  public close(): Observable<any> {
    const params: Object = {
      user: this.restService.auth.id,
      Code: this._document['order']
    };

    return this.restService
      .post(UrlModels.apiPickingGoods.replace(':controller', Controllers.close), params);
  }

  /**
   * Получить активный заказ пользователя
   * @returns {any|any}
   */
  public getActiveOrder(): Observable<any> {
    const params: Object = {
      user: this.restService.auth.id
    };

    return this.restService
      .post(UrlModels.apiPickingGoods.replace(':controller', Controllers.active), params);
  }

  /**
   * Получение товара по паллетам
   * @returns {any|any}
   */
  public get(): Observable<any> {
    const params: Object = {
      user: this.restService.auth.id,
      Code: this._document['order']
    };

    return this.restService
      .get(UrlModels.apiPickingGoods.replace(':controller', params['Code'])); // второй параметр это номер отборки
  }

  /**
   * Добавить товар в заказ на отборку.
   * @param waresSet - массив кодов товаров и их количества
   * @returns {any|any}
   */
  public add(waresSet: Array<any> = this._goodsList): Observable<any> {
    const params: Object = {};
    params['user'] = this.restService.auth.id;
    params['Code'] = this._document['order'];

    const data: Array<Object> = [];

    for (const item of waresSet) {
      const i: Object = {};
      i['Wares'] = item.code;
      i['wares'] = item.code;
      i['Count'] = item.amount || item.order;

      if (item.code !== undefined) {
        data.push(i);
      }
    }

    params['data'] = data;

    return this.restService
      .post(UrlModels.apiPickingGoods.replace(':controller', Controllers.add), params);
  }

  public createPallet(): Observable<any> {
    const params: Object = {
      user: this.restService.auth.id,
      code: this._document['order']
    };

    return this.restService
      .post(UrlModels.apiGetPalletNew, params);
  }

  // конец блока работы с запросами на сервер 1С
}
