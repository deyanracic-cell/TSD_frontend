import { Injectable } from '@angular/core';

import { UniversalDocModel } from '../../../models/universal-doc.model';

@Injectable()
export class UniversalDocService {

  public static isDesignedForDefault(typecode: string): boolean {

    let isExists = false;

    UniversalDocModel.customUrls
      .forEach(
        function(item: any) {
          if (item.tasktype === typecode) {
            isExists = true;
          }
        }
      );

    return isExists;
  }

  public static getTaskType(typecode: string): string {
    const tasktype = '';

    UniversalDocModel.customUrls.forEach(
      function(item: any) {
        if (item.tasktype === typecode) {
          return item.tasktype;
        }
      }
    );

    return tasktype;
  }
}
