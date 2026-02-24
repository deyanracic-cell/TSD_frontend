import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'humanizeDateTime'
})
export class HumanizeDateTimePipe implements PipeTransform {

  transform(value: any, args?: any): any {
    switch (args) {
      case 'date':
        return this.createDate(value);
      case 'time':
        return this.createTime(value);
      default:
        return
    }
  }

  // Принимает дату формата 2017-09-29T00:00:00 и переводит в 29.09.17
  private createDate(value):string {
    let res = value.split('T')[0];
    res = res.split('-');
    res = res[2] + '.' + res[1] + '.' + res[0].slice(-2);
    return res;
  }

  // Принимает дату формата 2017-09-29T12:30:47 и переводит в 12:30
  private createTime(value):string {
    let res = value.split('T')[1];
    res = res.split(':');
    res = res[0] + ':' + res[1];
    return res;
  }

}
