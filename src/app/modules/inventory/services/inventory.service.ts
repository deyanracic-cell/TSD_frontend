import { Injectable } from '@angular/core';

@Injectable()
export class InventoryLocalService {
    private _mp: any;
    private _wares: any;
    private _scanMode: boolean;
    private _taskid: number;

    constructor() {
        this._mp = {};
        this._wares = {};
        this._scanMode = true;
    }

    get taskid(): number {
        return this._taskid;
    }

    set taskid(value: number) {
        this._taskid = value;
    }

    get scanMode(): boolean {
        return this._scanMode;
    }

    set scanMode(value: boolean) {
        this._scanMode = value;
    }

    get wares(): any {
        return this._wares;
    }

    set wares(value: any) {
        this._wares = value.data;
    }

    get mp(): any {
        return this._mp;
    }

    set mp(value: any) {
        this._mp = value;
    }
}
