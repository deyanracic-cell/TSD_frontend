import { Injectable } from '@angular/core';

@Injectable()
export class WareStatuses {
  public static not_collected = {
    code: 0,
    desc: 'НЕ ОТОБРАН',
  };

  public static collected = {
    code: 1,
    desc: 'ОТОБРАН'
  };

  public static not_enough = {
    code: 2,
    desc: 'НЕ ХВАТАЕТ'
  }

  public static absent = {
    code: 3,
    desc: 'ОТСУТСВУЕТ'
  }

  public static byCode(code: number): Object {
    switch (code) {
      case 0:
        return this.not_collected;
      case 1:
        return this.collected;
      case 2:
        return this.not_enough;
      case 3:
        return this.absent
      default:
        return null;
    }
  }
}
