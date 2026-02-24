import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'cuttingTimeString'
})
export class CuttingTimeStringPipe implements PipeTransform {

  transform(value: string, args?: any): any {
    return value.substring(0, 5);
  }

}
