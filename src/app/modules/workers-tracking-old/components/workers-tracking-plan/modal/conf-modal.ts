import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { TableService } from '../../../services/table.service';

@Component({
    selector: 'app-conf-modal',
    templateUrl: './conf-modal.html',
    providers: [
        TableService
    ]
})
export class ConfModalComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    _showWindow: boolean;
    _data: any;
    private _shortName:  string;

    constructor(
        private _tableService: TableService
    ) {
        this._shortName = '';
    }

    setTime(): void {
        const day = new Date();
        let dd: any = day.getDate();
        let ddTomorrow: any = day.getDate() + 1;
        let mm: any = day.getMonth() + 1; // January is 0!
        const yyyy = day.getFullYear();
        let today: any;
        let tomorrow: any;

        if (dd < 10) {
            dd = '0' + dd;
        }
        if (ddTomorrow < 10) {
            ddTomorrow = '0' + ddTomorrow;
        }
        if (mm < 10) {
            mm = '0' + mm;
        }

        today =  yyyy + '-' + mm + '-' + dd; // dd+'-'+mm+'-'+yyyy;


        this._tableService
            .setTime(
                this._data.Code,
                'НН',
                0, // количество выставленых часов
                null,
                today.replace(/\-/ig, '') // за сегодня
               // this._userset
            )
            .subscribe(
                (res: any) => {
                    this.changeOn.next({
                        value: this._data.Code,
                        isForType: true,
                        type: 'НН',
                        presence: 0
                    });
                },
                (err: any) => {
                    console.error(err);
                }
            );
        this._showWindow = false;
    }

    ngOnInit(): any {
        this._showWindow = false;
    }

    cancel() {
        this._showWindow = false;
    }

    public open(x: any) {
        this._showWindow = true;
        this._data = x;
    }
}
