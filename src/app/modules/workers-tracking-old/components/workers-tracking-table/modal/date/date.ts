import {Component, OnInit, Output, EventEmitter} from '@angular/core';
import { TableService } from '../../../../services/table.service';

@Component({
  selector: 'app-date-modal',
  templateUrl: './date.html'
})

export class DateModalComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    _showWindow: boolean;
    private _data: any;
    private _d: any;
    private _m: any;
    _day: number;
    _months: any;

    constructor(
        private _tableService: TableService
    ) {}

    ngOnInit(): any {
        this._showWindow = false;
    }

    cancel() {
        this._showWindow = false;
    }

     incOrDecr(inc: boolean, dayOrMonths: string) {
         if (dayOrMonths === 'day') {
             if (inc) {  // увеличиваем
                 if (this._day < 31) {    // если дошли до 31, то начинаем сначала
                     this._day = this._day + 1;
                 } else {
                     this._day = 1;
                 }
            } else {      // уменьшаем
                if (this._day > 1) {    // в минус не уходим
                    this._day = this._day - 1;
                } else {
                    this._day = 31;
                }
            }
             if (this._day < 10 ) {
                 this._day = this._day;
             }
         } else {
             if (inc) {
                if (this._months < 12) {
                    this._months = this._months + 1;
                } else {
                    this._months = 1;
                }
            } else {
                 if (this._months > 1) {
                     this._months = this._months - 1;
                 } else {
                     this._months = 12;
                 }
            }
         }
    }

    changeDate(): void {

        this.changeOn.emit({
            day: (this._day < 10 ? '0' : '') + this._day,
            month: (this._months < 10 ? '0' : '') + this._months
        });
       this._showWindow = false;
    }

    public open(d: any, m: any) {
        this._showWindow = true;
        ( d.slice(0, 1) === '0' ? this._day =  parseInt(d.slice(1, 2), 10) : this._day =  parseInt(d, 10) );
        ( m.slice(0, 1) === '0' ? this._months =  m.slice(1, 2) : this._months =  m );


    }
}
