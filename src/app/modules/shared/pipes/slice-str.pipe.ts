import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'sliceStr'
})
export class SliceStrPipe implements PipeTransform {

  transform(value: string, start = 0, end = -1): any {
    return value.slice(start, end);
  }

}
