import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'reduce'
})
export class ReducePipe implements PipeTransform {

  transform(value: any, start = 0, key = null): any {
    try {
      return value.reduce((acc, val) => acc + val[key], start || 0);
    } catch (e) {
      return e.name;
    }
  }

}
