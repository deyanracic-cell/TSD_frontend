import { Injectable } from '@angular/core';

@Injectable()
/**
 * Класс хранит данные для взаимодействия компонент в интерфейсе
 * инвентаризации алкоголя.
 */
export class AlcoholInventoryLocalService {
    private _waresSet: Array<any>; // для таблицы всего отсканированного
    private _currentWares: any; // для текущиего сканируемого объекта
    private _taskid: number; // id текущего задания
    private _mark: string; // акцизная марка
    private _tasknumber: string; // номер задания в 1С

    constructor() {
        this._waresSet = [];
        this._currentWares = {};
        this._taskid = 0;
        this._mark = '';
        this._currentWares = {
            code: '',
            markcount: 0,
            name: 'Здесь будет наименование отсканированного товара...'
        };
    }

    public setToDefault(): void {
        this._currentWares = {
            code: '',
            markcount: 0,
            name: 'Здесь будет наименование отсканированного товара...'
        };
    }

    get tasknumber(): string {
      return this._tasknumber;
    }
    set tasknumber(value: string) {
      this._tasknumber = value;
    }

    get taskid(): number {
        return this._taskid;
    }

    set taskid(value: number) {
        this._taskid = value;
    }

    get waresSet(): Array<any> {
        return this._waresSet;
    }

    set waresSet(value: Array<any>) {
        this._waresSet = value;
    }

    get currentWares(): any {
        return this._currentWares;
    }

    set currentWares(value: any) {
        if (value !== undefined) {
            // this.currentWares = value.data;
            // this.currentWares.barcode = value.barcode;
            this._currentWares = value;
        }
    }

    set barcode(value: any) {
        this._currentWares.barcode = value;
    }

    set markcount(value: any) {
        this._currentWares.markcount = value;
    }

    set name(value: any) {
        this._currentWares.name = value;
    }

    set code(value: any) {
        this._currentWares.code = value;
    }

    get mark(): string {
        return this._mark;
    }

    set mark(value: string) {
        this._mark = value;
    }
}
