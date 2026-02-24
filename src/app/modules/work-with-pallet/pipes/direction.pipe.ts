import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'direction'
})
export class DirectionPipe implements PipeTransform {

  transform(value: string): string {
    return value.replace(
      /^Направление\s+(.)(.+)/i,
      (match, p1: string, p2: string) => p1.toUpperCase() + p2
    );
  }

}
