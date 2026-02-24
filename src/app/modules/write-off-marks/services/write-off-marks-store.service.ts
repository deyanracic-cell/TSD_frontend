import { Injectable } from '@angular/core';
import { DocumentTask, Ware } from '../models/write-off-marks.models';

@Injectable()
export class WriteOffMarksStoreService {

  task: DocumentTask = null
  wares: Ware[]
  deleteWare: Ware

  constructor() { }

  public clear(): void {
    this.task = null
    this.wares = []
    this.deleteWare = null
  }
}
