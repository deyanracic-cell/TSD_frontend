import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'percentFilling'
})
export class PercentFillingPipe implements PipeTransform {

  transform(value: any, args?: any): any {
    if (Number.isNaN(value)) {
      return '\u221e'
    } else if (!Number.isFinite(value)) {
      return '\u221e'
    } else {
      return value.toFixed(2)
    }
  }

}
