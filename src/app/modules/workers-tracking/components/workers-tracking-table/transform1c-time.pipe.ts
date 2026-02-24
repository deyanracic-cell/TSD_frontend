import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'transform1cTime'
})
export class Transform1cTimePipe implements PipeTransform {

  transform(value: any, args?: any): any {
    if (typeof value === 'number') {
      value = value.toFixed(2);
    }

    const arr = value ? value.split('.') : [0]
    return arr[0] + ' ч ' + (arr[1] ? (arr[1] + ' мин') : '');
  }

}
