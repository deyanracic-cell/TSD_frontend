import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {toNumber} from "lodash";

@Component({
  selector: 'app-set-date-simple',
  templateUrl: './set-date-simple.component.html'
})
export class SetDateSimpleComponent implements OnInit {
  @Output()
  event = new EventEmitter();

  _showWindow: boolean;
  _headerText = 'Ввод даты'
  day: any
  month: any
  year: any
  date: Date
  saveCurrentYear: any
  currentTime: string

  constructor() { }

  public ngOnInit() {
    this._showWindow = false;
  }

  public open(data: object): void {
    this._showWindow = true;
    this.date = new Date(data['date'])
    this.currentTime = data['time']
    this.currentDate(this.date)
  }

  public currentDate(date: Date): void {
    this.day = ('0' + date.getDate()).substr(-2)
    this.month = ('0' + (date.getMonth() + 1)).substr(-2)
    this.saveCurrentYear = date.getFullYear()
    this.year = ('0000' + date.getFullYear()).slice(-4)
  }

  public plusDay(): void {
    this.day = toNumber(this.day) + 1
    // Получаем количество дней в текущем месяце
    const countDaysInMonth = new Date(2024, this.month, 0).getDate();
    if (this.day > countDaysInMonth) {
      this.day = 1
    }
    this.day = ('0' + this.day).substr(-2)
  }

  public minusDay(): void {
    this.day = toNumber(this.day) - 1
    if (this.day <= 0) {
      this.day = 1
    }
    this.day = ('0' + this.day).substr(-2)
  }

  public plusMonth(): void {
    this.month = toNumber(this.month) + 1
    if (this.month > 12) {
      this.month = 1
    }
    this.month = ('0' + this.month).substr(-2)
  }

  public  minusMonth(): void {
    this.month = toNumber(this.month) - 1
    if (this.month <= 0) {
      this.month = 1
    }
    this.month = ('0' + this.month).substr(-2)
  }

  public plusYear(): void {
    this.year = toNumber(this.year) + 1
    if (this.year > 2030) {
      this.year = this.saveCurrentYear
    }
    this.year = ('0000' + this.year).slice(-4)
  }

  public  minusYear(): void {
    this.year = toNumber(this.year) - 1
    if (this.year < this.saveCurrentYear) {
      this.year = this.saveCurrentYear
    }
    this.year = ('0000' + this.year).slice(-4)
  }

  public ok(): void {
    this._showWindow = false;
    this.event.emit(this.createEmit(true, (this.year + '-' + this.month + '-' + this.day + 'T' + this.currentTime)));
  }

  public cancel(): void {
    this._showWindow = false;
    this.event.emit(this.createEmit(false));
  }

  private createEmit(logicValue: boolean, date?: string): Object {
    const emit: Object = {
      value: date,
      flag: logicValue
    };

    return emit;
  }
}
