import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'numFormat'
})
export class NumFormatPipe implements PipeTransform {

  // Для приведения к toFixed(n) вводи 'toFixedn', например:
  // 25546,98 | num-format: 'toFixed0'
  // Для добавления разрядности вводи 'numSpace', например:
  // 1112231 | num-format: 'numSpace'


  transform(value: any, args?: any): any {
    let toFixedVal = parseInt(args.slice(-1), 10);
    if (!value) {
      return 0
    }
    else {
      if (args === 'toFixed' + toFixedVal) {
      return value.toFixed(toFixedVal);
      }
      else {
        if (args === 'numSpace') {
          if (typeof (value) === 'number') {
            value = String (value);
          }
          return value.replace(/(\d)(?=(\d\d\d)+([^\d]|$))/g, '$1 ');
        }
        else {
          if (args === 'parseInt') {
            return parseInt(value);
          }
        }
      }
    }
  }

}
