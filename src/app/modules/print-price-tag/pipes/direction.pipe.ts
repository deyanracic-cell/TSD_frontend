import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'direction'
})
export class DirectionPipe implements PipeTransform {

  transform(value: string, args?: any): any {
    if (value.includes('Направление')) {
      return value.substring(value.indexOf(' ') + 1).charAt(0).toUpperCase() + value.substring(value.indexOf(' ') + 2);
    }
    return value;
  }

}
