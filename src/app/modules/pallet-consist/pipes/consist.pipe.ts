import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'consistPipe'
})
export class ConsistPipe implements PipeTransform {

  transform(first: number, second: number): any {
    const a: number = first;
    const s: number = second;

    if (a === 0) {
      return 'btn-default';
    } else if (s === 0) {
      return 'btn-primary';
    } else if (a === s) {
      return 'btn-success';
    } else if (a !== s) {
      return 'btn-warning';
    }
  }

}
