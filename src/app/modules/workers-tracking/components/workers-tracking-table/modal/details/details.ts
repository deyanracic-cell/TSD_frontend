import {Component, OnInit, Output, EventEmitter} from '@angular/core';

import { TableService } from '../../../../services/table.service';
import { DeviationsService } from '../../../../services/deviations.service';

@Component({
    selector: 'app-details-modal',
    templateUrl: './details.html'
})
export class DetailsModalComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    _showWindow: boolean;
    _data: any;
    private _totalArr: any;
    private _sites: any;
    _deviationsList: any;
    private _type: string;  // тип выбранный из вып списка

    selectedItem: any;

    private handleChangeOn(item: any): void {
    }

    constructor(
        private _tableService: TableService,
        private _deviationsService: DeviationsService
    ) {}

    ngOnInit(): any {
        this._showWindow = false;
    }

    ok() {
        this._showWindow = false;
    }

    cancel() {
        this._showWindow = false;
    }

    private setAmount(): void {
      //  this.changeOn.emit(this._amount);
    }

    public open(x: any, totalArr: any) {
        this._showWindow = true;
        this._data = x;
        this._totalArr = totalArr;
        this._deviationsService
        .getDeviations()
        .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this._deviationsList = res.data;
                    }
                },
                (err: any) => console.error(err)
            );
    }
}
