import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'prescence'
})
export class PrescencePipe implements PipeTransform {

  transform(value: string|number, args?: any): any {
    return ('0' + value.toString()).substr(-2);
  }

}
