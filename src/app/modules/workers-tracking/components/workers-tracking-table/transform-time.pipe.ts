import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'transformTime'
})
export class TransformTimePipe implements PipeTransform {
  transform(value: string, args?: any): any {
    if (!value) {
      return '';
    }

    let result: any;
    const date = new Date(parseInt(value, 10));
    const h = date.getUTCHours();
    const m = date.getUTCMinutes();
    const hs = (h < 10) ? '0' + h : h;
    const ms = (m < 10) ? '0' + m : m;

    result  = [ hs, ms].join(':');
    return result;
  }
}

