import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'dateformat'
})
export class DateFormatPipe implements PipeTransform {

  transform(value: number, args?: any): string {
    if (value) {
      let date = this.getDate(value);
      if (args === 'date') {
        return  `${date.day} ${date.monthName} ${date.year}`;
      }
      return `${date.day} ${date.monthName} ${date.year} ${date.hour}:${date.minutes}:${date.seconds}`;
    }
  }

  private getDate(value) {
    let date = new Date(value);
    let list_month = [
      'Января',
      'Февраля',
      'Марта',
      'Апреля',
      'Мая',
      'Июня',
      'Июля',
      'Августа',
      'Сентября',
      'Октября',
      'Ноября',
      'Декабря'
    ];
    let feb = (date.getFullYear() % 4 == 0)?29:28;
    let list_daysInMonth = [31,feb,31,30,31,30,31,31,30,31,30,31];
    let first_day  = new Date(date.getFullYear(), date.getMonth(), 1);

    return {
      day: date.getDate(),
      month: date.getMonth(),
      monthName: list_month[date.getMonth()],
      daysInMonth: list_daysInMonth[date.getMonth()],
      year: date.getFullYear(),
      firstWeekDay: first_day.getDay(),
      hour: this.checkTime(date.getHours()),
      minutes: this.checkTime(date.getMinutes()),
      seconds: this.checkTime(date.getSeconds())
    };
  };

  private checkTime(i){
    if (i<10) i="0" + i;
    return i;
  }
}
