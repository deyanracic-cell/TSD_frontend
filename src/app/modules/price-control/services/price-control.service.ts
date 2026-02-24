import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs/Observable';
import { NewTaskTypes } from '../../../models/task-types.model';
import { UrlModels } from '../../../models/urls.model';
import {IPrinter} from "../../print-price-tag/models/printer";

@Injectable()
export class PriceControlLocalService {
    private _wares: any;
    private _taskid: number;
    private _mp: any;
    private _quantity: number;
    private _selectedPrinter: IPrinter;

    constructor(
        private _restService: RestService
        // private _urlModel: UrlsModel
    ) {
        this._wares = {name: ''};
        this._taskid = 0;
        this._mp = '';
    }

    get quantity(): number {
      return this._quantity;
    }
    set quantity(value: number) {
      this._quantity = value;
    }

    get wares(): any {
        return this._wares;
    }
    set wares(value: any) {
        this._wares = value;
    }

    get taskid(): number {
        return this._taskid;
    }
    set taskid(value: number) {
        this._taskid = value;
    }

    get mp(): any {
        return this._mp;
    }
    set mp(value: any) {
        this._mp = value;
    }

    get selectedPrinter(): IPrinter {
        return this._selectedPrinter;
    }

    set selectedPrinter(value: IPrinter) {
        this._selectedPrinter = value
    }

    public getUserId() {
        return this._restService.auth.id;
    }

    public getBuyerInfo(barcode: string) {
      return this._restService.get(UrlModels.apiBuyerInfo.replace('{barcode}', barcode))
    }

    public updateRefillTask(waresSet: any) {
        return this._restService
            .post(UrlModels.wares
                    .replace(':id/', '')
                    .replace(':controller', 'task-refill'),
                {},
                waresSet
            );
    }

    public createTask(): Observable<any> {
        const params: any = {
            controller: NewTaskTypes.controllers.create,
            userId:     this._restService.auth.id,
            tasktypeid: NewTaskTypes.priceControl,
            checkopen:  true
        };

        return this._restService
            .post(UrlModels.newApiTasks, params);
    }

    public isTaskExists(): Observable<any> {
        const params: any = {
            controller: NewTaskTypes.controllers.active,
            userid: this._restService.auth.id,
            tasktypeid: NewTaskTypes.priceControl
        };

        return this._restService
            .get(UrlModels.newApiTasks, params);
    }

    // TODO сделать на настоящий сервис позже
    public removeWaresFromSet(wares: any): Observable<any> {
        const params: any = {
            waresid: wares.id
        };

        return this._restService
            .get(UrlModels.wares, params);
    }
}
