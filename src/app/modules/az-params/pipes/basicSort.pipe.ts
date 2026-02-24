import { Pipe } from '@angular/core';

@Pipe({
  name: 'sort'
})
export class BasicSortPipe {
  transform(array: Array<Object>, args: any): any {
    if (array !== undefined) {
      array.sort((a: any, b: any) => {
      return b[args] - a[args];
      });
    }
    return array;
  }
}
