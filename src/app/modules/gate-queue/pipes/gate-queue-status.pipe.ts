import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'gateQueueStatus'
})
export class GateQueueStatusPipe implements PipeTransform {

  transform(value: any, args?: any): any {
    if (value === 2) { // назначен
      return 'btn-warning';
    } else if (value === 0) { // свободные
      return 'btn-default';
    } else if (value === 4) { // свободные
      return 'btn-default';
    } else if (value === 3) { // занятые
      return 'btn-primary';
    } else if (value === 9) { // не работают
      return 'btn-default disabled';
    }
  }

}
