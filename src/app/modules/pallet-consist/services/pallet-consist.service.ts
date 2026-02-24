import { Injectable } from '@angular/core';

import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs/Observable';
import { BehaviorSubject, Subject, throwError } from 'rxjs';
import { DatePipe } from '@angular/common';
import { ResponseInterface } from '../../../models/response.model';
import { UrlModels } from '../../../models/urls.model';
import { hmsResponseHandler } from '../../../helpers/hmsHandler';
import { map, switchMap, tap } from 'rxjs/operators';
import { NewTaskTypes } from '../../../models/task-types.model';
import { TaskStatus } from '../../../models/task-status';
import { ReconciliationTaskInterface } from '../helpers/pallet-consist.models';

@Injectable()
export class PalletConsistService {

  task$ = new BehaviorSubject<ReconciliationTaskInterface>(null);
  additionToWaresArray: Subject<any> = new Subject();
  changeElementInArray: Subject<any> = new Subject();

  private _pallet: any;
  get pallet(): any { return this._pallet; }
  set pallet(value: any) { this._pallet = value; }

  private _scanned_place: Object;
  get scanned_place(): Object { return this._scanned_place; }
  set scanned_place(value: Object) { this._scanned_place = value; }

  private _sideSale: any;
  get sideSale(): any { return this._sideSale; }
  set sideSale(value: any) { this._sideSale = value; }

  private _waresArray: Array<any>;
  get waresArray(): Array<any> { return this._waresArray; }
  set waresArray(value: Array<any>) { this._waresArray = value; }

  private _trashWaresArray: Array<any>;
  get trashWaresArray(): Array<any> { return this._trashWaresArray; }
  set trashWaresArray(value: Array<any>) { this._trashWaresArray = value; }
  public pushItem(item: Object): void { this._trashWaresArray.push(item); }


  constructor(
    private restService: RestService,
    private datePipe: DatePipe,
  ) {
    this._trashWaresArray = [];
  }

  get userId() {
    return this.restService.auth['id']
  }

  public createWaresArrayFromPallet(array: Array<any>): void {

    const tArray: Array<any> = [];

    for (const item of array) {
      const chunk: Object = {
        name: item.waresName,
        supposed: item.quantity,
        actually: 0,
        code: item.waresCode,
        bestBeforeDate: item.bestbeforedate,
        weightbarcode: item.weightbarcode
      };

      tArray.push(chunk);
    }

    this._waresArray = tArray;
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

  public changeWaresInArray(code: number, amount: number): boolean {
    const wares: Object = this.getWaresDataFrom(code);

    if (wares !== null) {
      if (amount === 1) {
        wares['actually'] += 1;
      } else {
        wares['actually'] = amount;
      }
      this.reconciliationRows(<any>wares).subscribe(
        res => {
          this.changeElementInArray.next(wares);
          console.log('changeWaresInArray', wares);
        }
      );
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
      bestBeforeDate: wares['bestbeforedate'] || new Date()
    };

    this._waresArray.push(chunk);
    this.reconciliationRows(<any>chunk).subscribe(
      res => {
        this.additionToWaresArray.next(chunk);
        console.log('addWaresToArray', wares);
      }
    );
  }

  getTasks(): Observable<Object> {
    return this.restService.get(UrlModels.apiGetTaskUser, {userid: this.userId})
      .pipe(map(hmsResponseHandler));
  }

  getTask(guid: string): Observable<Object> {
    return this.restService.get(UrlModels.apiGetTaskUserData.replace('{guid}', guid), {userid: this.userId})
      .pipe(
        map(hmsResponseHandler),
        switchMap(task => {
          return (task['docs'] && task['docs'].length) ?
            this.restService.get(
              UrlModels.apiReconciliation(task['docs'][0]['guid']),
              {userid: this.userId}
            ).pipe(
              map(hmsResponseHandler),
              map(res => ({...task, ...res, uid: task['docs'][0]['guid']})),
              tap(res => console.log(res))
            ) : throwError('Остутствуют выборки');
        })
      );
  }

  postTask(palletBarcode: string): Observable<Object> {
    return this.restService.post(UrlModels.apiGetTaskUser, {
      userid: this.userId,
      type: NewTaskTypes.reconciliation,
      palletBarcode: palletBarcode
    }).pipe(map(hmsResponseHandler));
  }

  setTaskStatus(guid: string, status: string|TaskStatus): Observable<Object> {
    return this.restService.put(
      UrlModels.apiGetTaskUserData.replace('{guid}', guid),
      {status: status, userid: this.userId}
      ).pipe(map(hmsResponseHandler));
  }

  /*
    waresBarcode– штрихкод товара;
    waresCount– количество товара;
    userid- номер пользователя.
   */
  reconciliationRows(ware: {
    actually: number,
    bestBeforeDate: string, // "2017-05-07T00:00:00"
    code: string, // "10249"
    name: string, // "Вода Бон Аква 1л н/газ"
    supposed: number,
    weightbarcode: boolean
  }): Observable<Object> {
    return this.restService.post(UrlModels.apiReconciliationRows(this.task$.value.uid), {
      waresBarcode: ware.code,
      waresCount: ware.actually,
      userid: this.userId,
    });
  }
}
