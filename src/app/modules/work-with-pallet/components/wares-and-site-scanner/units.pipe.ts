import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'units'
})
export class UnitsPipe implements PipeTransform {

  transform(value: any, args?: any): any {
    return value === 'true' ? 'кг.' : 'шт.';
  }

}
