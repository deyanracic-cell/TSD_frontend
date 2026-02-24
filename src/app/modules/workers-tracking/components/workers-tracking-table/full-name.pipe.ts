import { Pipe, PipeTransform } from '@angular/core';
import { TimeTypeService } from '../../services/time-type.service';

@Pipe({
  name: 'fullName'
}

)
export class FullNamePipe implements PipeTransform {

  constructor(
     private _timeTypeService: TimeTypeService
  ) {}

  transform(value: any, args?: any): any {
    return this._timeTypeService.getName(value);
  }

}
