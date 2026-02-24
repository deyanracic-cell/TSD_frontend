import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { TableService } from '../../../services/table.service';

@Component({
    selector: 'app-plan-modal',
    templateUrl: './plan-modal.html',
    providers: [
        TableService
    ]
})
export class PlanModalComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    _showWindow: boolean;
    private _presence: number;
    private _night: number;
    _data: any;
    private _type = 'Явка';
    private _shortName:  string;
    private _timeList: any;
    private _first: boolean;
    _startTime: any;
    _endTime: any;
    private _dateEnd: any;
    private _sendDay: any;
    private _newStartTime: any;
    private _newEndTime: any;


    constructor(
        private _tableService: TableService
    ) {
        this._shortName = '';
    }

    stringToDate(date): Date {
      return new Date(parseFloat(date.slice(0, 4)), parseFloat(date.slice(4, 6)) - 1,  parseFloat(date.slice(6, 8)));
    }

    checkHours(hours) {
      if (hours < 0) {
        return 0;
      } else if (hours > 4) {
        return hours - 1;
      }
      return hours;
    }

    hoursBetween(from: Date, till: Date): number {
      return (till > from) ? ((+till) - (+from)) / 3600000 : 0;
    }

  setTimeNew(): void {
      const day = this._sendDay ? this.stringToDate(this._sendDay) : new Date();
      const dateStart = new Date(day.getFullYear(), day.getMonth(), day.getDate(), this._startTime);
      const dateEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate(), this._endTime);
      if (this._startTime >= this._endTime) {
        dateEnd.setDate(dateEnd.getDate() + 1);
      }
      // начало и окончание ночи
      const nightStart = new Date(dateStart.getFullYear(), dateStart.getMonth(), dateStart.getDate(), 23);
      const nightEnd1 = new Date(dateStart.getFullYear(), dateStart.getMonth(), dateStart.getDate(), 7);
      const nightEnd2 = new Date(nightEnd1);
      nightEnd2.setDate(nightEnd2.getDate() + 1);
      // ночные часы
      const night1 = this.hoursBetween(dateStart, nightEnd1);
      const nightTill = (dateEnd > nightEnd2) ? nightEnd2 : dateEnd;
      const night2 = this.hoursBetween(nightStart, nightTill);
      const night = this.checkHours(night1) + this.checkHours(night2);
      /*// дневные часы
      const dayFrom1 = (dateStart < nightEnd1) ? nightEnd1 : dateStart;
      const dayTill1 = (dateEnd > nightStart) ? nightStart : dateEnd;
      const day1 = this.hoursBetween(dayFrom1, dayTill1);
      const day2 = this.hoursBetween(nightEnd2, dateEnd);
      const dayH = this.checkHours(day1) + this.checkHours(day2);*/
      // Всего часов
      const presence = this.checkHours(this.hoursBetween(dateStart, dateEnd));
    this._tableService
      .setTime(
        this._data.Code,
        this._type,  // можно заменить на короткое значение,
        presence, // количество выставленых часов
        night, // ночные
        this._tableService.datePipe.transform(dateStart, 'yyyyMMdd'),
        this._tableService.datePipe.transform(dateStart, 'yyyy-MM-ddTHH:00'),  // "2016-10-05T00:00:00" - В таком формате нужно 1c
        this._tableService.datePipe.transform(dateEnd, 'yyyy-MM-ddTHH:00')
      )
      .subscribe(
        (res: any) => {
          const params: any = {
            code: this._data.Code,
            type: 'Я',
            presence: presence, // количество выставленых часов
            night: night,
            transformStart: this._tableService.datePipe.transform(dateStart, 'yyyy-MM-ddTHH:00'),
            transformEnd: this._tableService.datePipe.transform(dateEnd, 'yyyy-MM-ddTHH:00'),
          };
          this.changeOn.emit({
            value: this._data.Code,
            isForType: true,
            type: 'Я',
            presence: presence,
            night: night,
            startTime: this._startTime,
            endTime: this._endTime,
            params: params
          });
        },
        (err: any) => {
          console.error(err);
        }
      );
    this._showWindow = false;
  }

    // тут какой-то расчет дат у Светы был дикий. я хз и переписал выше
    setTime(): void {
      // определяем за какой день делать изменения. если this._sendDay передено,
      // значит компонент был вызван из табеля и нужно делать изменения за переданый день
      let day: any;
      if (this._sendDay) {
          // let day: any;
          day = this._sendDay;
          var dd: any = day.slice(6, 8);
          var ddTomorrow: any = parseInt(dd, 10) + 1;
          var mm: any = day.slice(4, 6);
          var yyyy: any = day.slice(0, 4);
      } else {
          day = new(Date);
          var dd: any = day.getDate();
          var ddTomorrow: any = day.getDate() + 1;
          var mm: any = day.getMonth() + 1; // January is 0!
          var yyyy = day.getFullYear();

          this._startTime = parseInt(this._newStartTime, 10);   ///!!!
          this._endTime = parseInt(this._newEndTime, 10);

          if (dd < 10) {
              dd = '0' + dd;
          }

          if (mm < 10) {
              mm = '0' + mm;
          }
      }

    if (ddTomorrow < 10) {
          ddTomorrow = '0' + ddTomorrow;
    }

    var today: any;
    var tomorrow: any;

    today =  yyyy + '-' + mm + '-' + dd; // dd+'-'+mm+'-'+yyyy;
    if (mm === '02' && dd === 28) {
        ddTomorrow = '01';
    }

      tomorrow = yyyy + '-' + mm + '-' + ddTomorrow;
    // считаем колличество рабочих часов

    if (this._startTime < this._endTime) {
        this._presence = this._endTime - this._startTime;
        this._night = 0;
        this._dateEnd = today;
    } else {
      if (this._endTime < 6) {
        this._night = this._endTime + 1; // +1 это час с 23 до 24
        this._presence =  (23 - this._startTime) + this._night;
      }
      if (this._endTime = 6) {
        this._night = 6;
        this._presence =  (23 - this._startTime) + this._night;
      }
       if (this._endTime = 7) {
        this._night = 7;
        this._presence =  (23 - this._startTime) + this._night;
      }
       if (this._endTime > 7) {
        this._night = 7;
        this._presence =  (23 - this._startTime) + (this._endTime - 7) + this._night;
      }
        this._dateEnd = tomorrow;
    }

    // обед
    if (this._presence >= 6) { // Марина не уверена насчет 6
          this._presence = this._presence - 1;
       }

    if (this._startTime < 10) {
        this._startTime = '0' + this._startTime;
    }
     if (this._endTime < 10) {
        this._endTime = '0' + this._endTime;
    }

    this._tableService
        .setTime(
            this._data.Code,
            this._type,  // можно заменить на короткое значение,
            this._presence, // количество выставленых часов
            this._night, // ночные
            today.replace(/\-/ig, '') ,
            today + 'T' + this._startTime + ':00:00',  // "2016-10-05T00:00:00" - В таком формате нужно 1c
            this._dateEnd + 'T' + this._endTime + ':00:00'
        )
        .subscribe(
            (res: any) => {
                const params: any = {
                      code: this._data.Code,
                      type: 'Я',
                      presence: this._presence, // количество выставленых часов
                      night: this._night,
                      transformStart: today + 'T' + this._startTime + ':00:00',
                      transformEnd: this._dateEnd + 'T' + this._endTime + ':00:00',
                };
                this.changeOn.emit({
                    value: this._data.Code,
                    isForType: true,
                    type: 'Я',
                    presence: this._presence,
                    night: this._night,
                    startTime: this._startTime,
                    endTime: this._endTime,
                    params: params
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

    incOrDecr(inc: boolean, start: boolean) {
         if (start) {
             if (inc) {  // увеличиваем
                 if (this._startTime < 23) {    // если дошли до 24, то начинаем сначала
                     this._startTime = this._startTime + 1;
                 } else {
                     this._startTime = 0;
                 }
            } else {      // уменьшаем
                if (this._startTime > 1) {    // в минус не уходим
                    this._startTime = this._startTime - 1;
                } else {
                    this._endTime = 23;
                }
            }
         } else {
             if (inc) {
                if (this._endTime < 23) {
                    this._endTime = this._endTime + 1;
                } else {
                    this._endTime = 0;
                }
            } else {
                 if (this._endTime > 1) {
                     this._endTime = this._endTime - 1;
                 } else {
                     this._endTime = 23;
                 }
            }
         }
      this._newStartTime = this._startTime;
      this._newEndTime = this._endTime;
    }

    cancel() {
        this._showWindow = false;
        this._type = '';
    }

    public open(x: any, day: any = null) {
        this._showWindow = true;
        this._data = x;
        this._sendDay = day;
      if (this._sendDay) {
        this._startTime = 1;
        this._endTime = 23;
      } else {
        this._startTime = parseInt(x.TimeStart, 10);
        this._endTime = parseInt(x.TimeEnd, 10);
      }
        this._type = 'Я';
        this._first = true;
    }
}
