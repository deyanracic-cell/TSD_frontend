import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'mapToIterable'
})
export class MapToIterablePipe implements PipeTransform {

  transform(map: Map<any, any>, args?: any): Array<any> {
    console.log('pipe', map)
    return Array.from(map.values());
  }

}
