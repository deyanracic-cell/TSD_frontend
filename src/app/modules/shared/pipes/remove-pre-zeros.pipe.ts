import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'removePreZeros'
})
export class RemovePreZerosPipe implements PipeTransform {

  transform(value: any, args?: any): any {
    return /^0*(\d*)$/.exec(value)[1];
  }

}
