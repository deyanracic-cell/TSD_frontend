import { Pipe, PipeTransform } from '@angular/core';
// TODO: move to shared after replenishment
@Pipe({
  name: 'pfree'
})
export class PfreePipe implements PipeTransform {

  transform(value: string): any {
    return value.replace(/^(PFREE)0+(\d+)$/, (match, p1, p2) => p1 + p2);
  }

}
