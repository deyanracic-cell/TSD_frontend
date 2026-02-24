import { Injectable } from '@angular/core';
import { Observable } from "rxjs/Observable";
import { UrlModels } from "../../../models/urls.model";
import { RestService } from "../../shared/services/rest.service";
import { map } from "rxjs/operators";
import { hmsResponseHandler } from "../../../helpers/hmsHandler";
import { NewTaskTypes } from "../../../models/task-types.model";

@Injectable({
    providedIn: 'root'
})
export class ApiService {

    constructor(private rest: RestService) {
    }

    /**
     * Метод возвращает список товароов из задания.
     * @param taskid - номер задания
     * @returns {any}
     */
    getList(taskid: number): Observable<any> {
        const params: Object = {
            controller: taskid.toString(),
            taskid: taskid
        };

        return this.rest
            .get(UrlModels.apiWares, params)
            .pipe(
                map(hmsResponseHandler)
            );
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
     * @returns {Observable|any}
     */

    addWareInARow(taskid: number,
                  waresid: string,
                  quantity: number,
                  noPrice = false,
                  noWares = false,
                  barcodePrice = '',
                  barcodeWares = '',
                  price = 0): Observable<any> {
        const params: Object = {
            controller: 'change',
            taskid: taskid,
            waresid: waresid,
            quantity: quantity,
            noPrice: noPrice,
            noWares: noWares,
        };

        return this.rest.post(UrlModels.apiWares, params)
            .pipe(
                map(hmsResponseHandler)
            );
    }

    /**
     * Метод возвращает местоположение для определенного задания.
     * @param taskid - номер задания в 1С
     * @returns {any}
     */
    public getMp(taskid: number): Observable<any> {
        const params: Object = {
            controller: NewTaskTypes.controllers.site,
            taskid: taskid
        };

        return this.rest
            .get(UrlModels.newApiTasks + '/taskid'.replace('taskid', taskid.toString()),
                params)
            .pipe(
                map(hmsResponseHandler)
            )
    }
}
