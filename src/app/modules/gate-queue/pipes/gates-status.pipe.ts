import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'gatesStatus'
})
export class GatesStatusPipe implements PipeTransform {

  transform(value: any, args?: any): any {
    return value === 9 ? 'btn-default' : 'btn-success';
  }

}
