import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'humanDate'
})
export class HumanDatePipe implements PipeTransform {
  // transform system date 2017-01-05 to human 05.01.17
  transform(value: any, args?: any): any {
    if (args === 'standart') {
      let date = value.split('-');
      date = date[2] + '.' + date[1] + '.' + date[0].slice(-2);
      return date
    }
  }

}
