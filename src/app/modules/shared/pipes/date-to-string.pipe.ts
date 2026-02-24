import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'dateToString'
})
export class DateToStringPipe implements PipeTransform {

  transform(value: any, args?: any): any {
    const date = new Date(value);

    if (!this.isValidDate(date)) {
      return ''
    }

    const month = date.getMonth() + 1;
    let strMonth: string;

    // if (month < 10) {
    //   strMonth = '0' + month;
    // }
    strMonth = ('0' + month).slice(-2);

    let returnDate = date.getUTCDate() + '-' + strMonth + '-' + date.getFullYear();
    if (args === 'dots') {
      returnDate = ('0' + date.getDate()).slice(-2) + '.' + ('0' + (date.getMonth() + 1)).slice(-2) + '.' + date.getFullYear().toString().slice(-2)
    }
    if (args !== undefined && args.length > 0) {
      if (args === 'with time') {
        returnDate += ' ' + date.getUTCHours() + ':' + date.getUTCMinutes() + ':' + date.getUTCSeconds()
      }
    }

    return returnDate;
  }

  private isValidDate(date): boolean {
    if ( Object.prototype.toString.call(date) === '[object Date]' ) {
      // it is a date
      if (isNaN(date.getTime())) {
        // date is not valid
        return false
      } else {
        // date is valid
        return true
      }
    } else {
      // not a date
      return false
    }
  }

}
