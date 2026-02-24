import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'transformShortTime'
})
export class TransformShortTimePipe implements PipeTransform {

  transform(value: number, args?: any): any {
    if (value === 0) {
      return '0 ч 00 мин';
    }

    if (!value) {
      return '';
    }

    let hh: number;
    let mm: number;
    const minutes: number = Math.trunc (value / 1000 / 60);

    hh = Math.trunc(minutes / 60);
    mm = minutes - hh * 60;
    if (hh === 0) {
      return ((mm >= 10 ? '' + mm : '0' + mm) + 'мин.');
    } else {
      return (hh >= 10 ? '' + hh : '0' + hh)  + 'ч. ' + (mm >= 10 ? '' + mm : '0' + mm) + 'мин.';
    }
  }
}


