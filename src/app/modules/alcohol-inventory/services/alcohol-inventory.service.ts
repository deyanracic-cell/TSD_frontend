import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs/Observable';
import { UrlModels } from '../../../models/urls.model';

@Injectable()
/**
 * Сервис для работы с запросами по алкогольной инвентаризации.
 */
export class NewAlcoholInventoryService {
    private _controllers: any;

    constructor(
        private _restService: RestService
    ) {
        this._controllers = {
            addOrRemove: 'change',
            deleteAllMarksOnWares: 'clear',
            getListWaresAndMarks: '',
            getMarksOnTheWaresAmount: 'count',
            add: 'add'
        };
    }

    /**
     * Метод добавляет или удаляет марку из задания.
     * @param taskid - номер задания
     * @param waresid - код номенклатуры
     * @param mark - акцизная марка
     * @param barcode - штрихкод номенклатуры
     * @returns {any|any}
     */
    public addOrRemoveMark( taskid: number,
                            waresid: number,
                            mark: string,
                            barcode: number
    ): Observable<any> {
        const params: any = {
            controller: this._controllers.addOrRemove,
            taskid: taskid,
            waresid: waresid,
            mark: mark,
            barcode: barcode
        };

        return this._restService
            .post(UrlModels.apiAlcoholInventory, params);
    }

    /**
     * Метод удаляет все марки, привязанные к определенной номенклатуре.
     * @param taskid - номер задания
     * @param waresid - код товара
     * @returns {any|any}
     */
    public deleteAllMarksOnWares(taskid: number, waresid: number): Observable<any> {
        const params: any = {
            controller: this._controllers.deleteAllMarksOnWares,
            taskid: taskid,
            waresid: waresid
        };

        return this._restService
            .post(UrlModels.apiAlcoholInventory, params);
    }

    /**
     * Метод возвращает список номенклатуры со всеми марками
     * привязанными к конкретному заданию.
     * @param taskid - номер задания
     * @returns {any}
     */
    public getAllWaresAndMarksInfoFromTask(taskid: number): Observable<any> {
        const params: any = {
            controller: this._controllers.getListWaresAndMarks,
            taskid: taskid
        };

        return this._restService
            .get(UrlModels.apiAlcoholInventory + taskid.toString(), params);
    }

    /**
     * Метод возвращает количество акцизных марок для определенной номенклатуры
     * из заданного задания.
     * @param taskid - номер задания
     * @param waresid - номенклатура
     * @returns {any}
     */
    public getMarksOnWaresAmount(taskid: number, waresid: string): Observable<any> {
        const params: any = {
            controller: this._controllers.getMarksOnTheWaresAmount,
            taskid: taskid,
            waresid: waresid
        };

        return this._restService
            .get(UrlModels.apiAlcoholInventory + '/' + taskid + '/' + waresid, params);
    }

    /**
     * Метод добавляет акцизную марку в задание. Поле "isRepeated" равно true,
     * если акциза уже была ранее добавлена в задание.
     * @param taskid - id задания
     * @param waresid - код товара
     * @param barcode - штрихкод товара
     * @param excise - акцизная марка
     * @returns {any|any}
     */
    public tryToAddExcise( taskid: number,
                           waresid: number,
                           barcode: string,
                           excise: string ): Observable<any> {
        const params: any = {
            controller: this._controllers.add,
            taskid: taskid,
            waresid: waresid,
            barcode: barcode,
            mark: excise
        };


        return this._restService
            .post(UrlModels.apiAlcoholInventory, params);
    }
}
