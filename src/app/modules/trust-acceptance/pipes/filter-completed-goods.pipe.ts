import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filterCompletedGoods'
})
export class FilterCompletedGoodsPipe implements PipeTransform {

  transform(value: any, args?: any): any {
    let result = [];
    if (args) {
      if (value) {
        value.forEach(x => {
          if (x.unitCount !== x.expectedCount) {
            result.push(x)
          }
        });
      }
    } else if (!args) {
      result = value
    }
    return result;
  }

}
