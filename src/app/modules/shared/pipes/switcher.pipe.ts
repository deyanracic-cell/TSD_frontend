import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'switcherPipe'
})
export class SwitcherPipe implements PipeTransform {

  transform(value: boolean, args?: any): any {
    if (value === true) {
      return 'btn-success';
    } else {
      return 'btn-default';
    }
  }

}
