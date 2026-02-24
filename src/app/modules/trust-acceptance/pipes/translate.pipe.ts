import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'translatePipe'
})
export class translatePipe implements PipeTransform {
  private dictionary: Array<Object>;

  transform(value: any, args?: any): any {
    this.dictionary = [{
    'original': 'shipment',
    'translate': 'отправка'}];
    let i = 0;
    let result = '';
    this.dictionary.forEach(x => {
      if (x['original'] === value) {
        result = x['translate']
      } else if (i === this.dictionary.length - 1) {
        result = value
      }
      i++
    });
    return result
  }

}
