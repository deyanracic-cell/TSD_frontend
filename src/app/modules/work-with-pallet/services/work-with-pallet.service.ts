import { Injectable } from '@angular/core';

import { Observable } from 'rxjs/Observable';

import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { NewTaskTypes } from '../../../models/task-types.model';
import { map } from 'rxjs/operators';
import { hmsResponseHandler } from '../../../helpers/hmsHandler';
import { TaskStatus } from '../../../models/task-status';
import {
  MixPalletDirectionModel,
  MixPalletModel,
  MixPalletSplitData,
  MixPalletWareModel
} from '../models/mix-pallet.model';

@Injectable()
export class WorkWithPalletService {
    private _currentTaskType = '';
    private _currentPallet: any = {};
    private _nextPallet: any = {};
    private _palletToPallet = false;
    private _amountOfWares = 0;
    private _taskid = '';

    private _isSiteBarcode: boolean;
    get isSiteBarcode(): boolean { return this._isSiteBarcode; }
    set isSiteBarcode(value: boolean) { this._isSiteBarcode = value; }

    private _fromTrashbin: boolean;
    get fromTrashbin(): boolean { return this._fromTrashbin; }
    set fromTrashbin(value: boolean) { this._fromTrashbin = value; }

    private palletForCreate: Object;

    private _successMsg: string;
    get successMsg(): string { return this._successMsg; }
    set successMsg(value: string) { this._successMsg = value; }

    get permissions(): Object {
      return this._restService.auth['permissions'];
    }

    constructor(
        private _restService: RestService
    ) {
        this._currentTaskType = NewTaskTypes.workWithPallet;
        this._successMsg = '';
        this.initCreatePallet();
    }

    public initCreatePallet(): void {
        this.palletForCreate = {
            createIsNeeded: false,
            barcode: undefined
        };
    }

    get createPalletIsNeeded(): boolean { return this.palletForCreate['createIsNeeded']; }
    get createPalletBarcode(): string { return this.palletForCreate['barcode']; }
    set setDataForCreatePallet(value: Object) { this.palletForCreate = value; }

    get taskid(): string { return this._taskid; }
    set taskid(value: string) { this._taskid = value; }

    get nextPallet(): any { return this._nextPallet; }
    set nextPallet(value: any) { this._nextPallet = value; }

    public createTask(): Observable<any> {
        const params: any = {
            controller: 'create',
            userId:     this._restService.auth.id,
            tasktypeid: this._currentTaskType,
            checkopen:  true
        };

        return this._restService
            .post(UrlModels.newApiTasks, params);
    }

  createPalletTask(data: {type: string, palletBarcode: string}): Observable<Object> {
    return this._restService.post(UrlModels.apiMakeNewTaskShip, {
      userId: this._restService.auth.id,
      ...data
    }).pipe(map(hmsResponseHandler));
  }

    getPalletTasks(): Observable<object> {
        return this._restService.get(UrlModels.apiMakeNewTaskShip, {
          userid: this._restService.auth.id,
          type: ['palletLifting', 'palletRemoving']
        }).pipe(map(hmsResponseHandler));
    }

    setTaskStatus(guid: string, status: TaskStatus|string): Observable<any> {
      return this._restService.put(UrlModels.apiMakeNewTaskShip + '/' + guid, {
        userid: this._restService.auth.id,
        status: status,
      }).pipe(map(hmsResponseHandler));
    }

    public isTaskExists(): Observable<any> {
        const params: any = {
            controller: NewTaskTypes.controllers.active,
            userid: this._restService.auth.id,
            tasktypeid: this._currentTaskType
        };

        return this._restService
            .get(UrlModels.newApiTasks, params);
    }

    public getBarcodeInfo(barcode: string): Observable<any> {
        const params: any = {
            barcode: barcode
        };

        return this._restService
            .get(UrlModels.apiBarcodeInfo.replace('{barcode}', barcode), params);
    }

    public getCurrentPallet(): any {
        return this._currentPallet;
    }

    public setCurrentPallet(pallet: any): void {
        this._currentPallet = pallet;
    }

    public setPalletToPallet(param: boolean): void {
        this._palletToPallet = param;
    }

    public getPalletToPallet(): boolean {
        return this._palletToPallet;
    }

    // TODO дописать правильный запрос
    public getWaresOnPallet(): Observable<any> {
        const params: any = {
            controller: 'find',
            barcode: this._currentPallet.code
        };

        return this._restService
            .get(UrlModels.apiPallet, params);
    }

    // TODO доделать на настоящий сервис
    public moveAllWaresToPallet(wares: any, pallet: string): Observable<any> {
        const params: any = {
            controller: 'wareschange',
            wares: wares,
            pallet: pallet
        };

        return this._restService
            .post(UrlModels.apiPallet, params);
    }

    // TODO переделать на настоящий запрос
    public moveWaresToPallet(waresBarcode: string, palletBarcode: string): Observable<any> {
        const params: any = {
            controller: 'wareschange',
            barcode: waresBarcode,
            pallet: palletBarcode
        };

        return this._restService
            .post(UrlModels.apiPallet, params);
    }

    public setAmount(amount: number): void {
        this._amountOfWares = amount;
    }

    public getAmount(): number {
        return this._amountOfWares;
    }

    // Mix pallets
    getMixPallets({direction, userId}: {direction?: string, userId?: boolean}): Observable<MixPalletModel[]> {
        const params = {};
        if (direction) params['direction'] = direction;
        if (userId) params['userId'] = this._restService.auth['id'];
        return this._restService.get(UrlModels.getPalletsMix, params)
          .pipe(
            map(hmsResponseHandler),
            map(res =>
              res['pallets'] instanceof Array ?
                res['pallets'].map(p => new MixPalletModel(<any>p)) :
                []
            ),
          );
    }

    getMixPallet(barcode: string): Observable<{
      directions: MixPalletDirectionModel[],
      wares: MixPalletWareModel[],
      waresChangeAfterSplit: boolean
    }> {
      return this._restService.get(UrlModels.getPalletsMixBarcode(barcode))
        .pipe(
          map(hmsResponseHandler),
          map(res => ({
            directions: res['directions'].map(d => new MixPalletDirectionModel(d)),
            wares: res['wares'].map(w => new MixPalletWareModel(w)),
            waresChangeAfterSplit: res['waresChangeAfterSplit'],
          })),
        );
    }

    postMixPalletDirectionPrint(params: {
      mixPallet: string,
      printer: string,
      directionPallet?: string[],
    }): Observable<void> {
      return this._restService.post(UrlModels.palletsMixDirectionPrint, {
        userid: this._restService.auth['id'],
        ...params,
      }).pipe(
        map(hmsResponseHandler),
      );
    }

    postMixPalletSplit(palletBarcode: string): Observable<MixPalletSplitData[]> {
      return this._restService.post(UrlModels.palletsMixSplit(palletBarcode))
        .pipe(
          map(hmsResponseHandler),
          map(res => res['splitData'].map(data => new MixPalletSplitData(data))),
        );
    }

    getMixPalletSplit(palletBarcode: string): Observable<MixPalletSplitData[]> {
      return this._restService.get(UrlModels.palletsMixSplit(palletBarcode))
        .pipe(
          map(hmsResponseHandler),
          map(res => res['splitData'].map(data => new MixPalletSplitData(data))),
        );
    }

    deleteMixPalletSplit(palletBarcode: string): Observable<any> {
      return this._restService.delete(UrlModels.palletsMixSplit(palletBarcode))
        .pipe(map(hmsResponseHandler));
    }

    postDirectionPalletActivation(mixPallet: string, directionPallet: string): Observable<any> {
      return this._restService.post(UrlModels.palletsDirectionActivation, {
        userid: this._restService.auth['id'],
        mixPallet, directionPallet,
      }).pipe(map(hmsResponseHandler));
    }

    getPalletsDirectionActivated(barcode: string): Observable<any> {
      return this._restService.get(UrlModels.palletsDirectionActivated(barcode))
        .pipe(map(hmsResponseHandler));
    }
}
