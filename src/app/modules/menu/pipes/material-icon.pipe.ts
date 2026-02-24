import { Pipe, PipeTransform } from '@angular/core';

import { MenuService } from '../../shared/services/menu.service';

@Pipe({
  name: 'materialIcon'
})
export class MaterialIconPipe implements PipeTransform {

  constructor(
    private menuService: MenuService
  ) { }

  transform(value: string, args?: any): string {
    const obj: Object = this.menuService.getObjectFromTasksModel(value);

    if (obj !== null) {
      if (args === 'icon') {
        return obj['icon'];
      } else if (args === 'title') {
        return obj['title'];
      }
    }

    if (args === 'icon') {
      return 'do_not_disturb';
    } else if (args === 'title') {
      return 'не известный тип задания';
    } else {
      return '';
    }
  }

}
