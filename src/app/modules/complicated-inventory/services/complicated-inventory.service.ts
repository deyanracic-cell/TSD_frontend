import { Injectable } from '@angular/core'
import { Wares } from '../classes/wares'

import { RestService } from '../../shared/services/rest.service'
import { Urls } from '../enums/urls.enum'

import { Observable } from 'rxjs/Observable'

import { Site } from '../classes/site'
import {UrlModels} from "../../../models/urls.model";
import {Tasks} from '../enums/tasks.enum';

@Injectable()
export class ComplicatedInventoryService {

  private _guid: string;
  get guid(): string { return this._guid }
  set guid(value: string) { this._guid = value }

  private _guidForWares: string;
  get guidForWares(): string { return this._guidForWares }
  set guidForWares(value: string) { this._guidForWares = value }

  private _waresList: Array<Wares>;
  get waresList(): Array<Wares> { return this._waresList }
  set waresList(value: Array<Wares>) { this._waresList = value }

  private _site: Site;
  get site(): Site { return this._site }
  set site(value: Site) { this._site = value }

  private _typecode: string;
  get typecode(): string { return this._typecode }
  set typecode(value: string) { this._typecode = value }

  private _taskPalletActive: Object;
  get taskPalletActive(): Object {return this._taskPalletActive}
  set taskPalletActive(value: Object) {this._taskPalletActive = value}

  private _currentChosenTask: Object;
  get currentChosenTask(): Object {return this._currentChosenTask}
  set currentChosenTask(value: Object) {this._currentChosenTask = value}

  constructor(
    private restService: RestService
  ) {
    this._waresList = []
  }

  // init(): void {
  //   this._site = new Site('', '', '')
  //   this._waresList = []
  // }

  // changeWares(waresEl: Wares): void {
  //   for (const wares of this._waresList) {
  //     if (wares['code'] === waresEl.code) {
  //       wares['amount'] = waresEl.amount
  //       return
  //     }
  //   }
  //
  //   this._waresList.push(waresEl)
  // }

  getWaresAmount(waresEl: Wares): number {
    for (const wares of this.waresList) {
      if (wares.code === waresEl.code) {
        return wares.amount
      }
    }

    return null
  }

  getDocData(guid = this.guidForWares): Observable<any> {
    const params: Object = {
      controller: guid
    };

    return this.restService.get(Urls.getDocument, params)
  }

  changeDocData(waresEl): Observable<any> {
    const params: Object = {
      controller: this.guidForWares,
      userid: this.restService.auth.id,
      waresBarcode: waresEl.barcode,
      // Если алкоголь, то чтобы избежать ошибок, количество добавляется здесь, а потом запрашиватся актуальное
      waresCount: waresEl.alcohol && this.taskPalletActive['taskType'] === Tasks.inventoryAlco ? waresEl.amount + 1 : waresEl.amount
      // waresCount: waresEl.amount
    };
    if (waresEl['alcohol']) {
      params['waresMark'] = waresEl['marks']
    }
    else if (waresEl['markedWare']) {
      params['controlMark'] = waresEl['marks']
    }
    return this.restService.post(Urls.changeDocument, params)
  }

  public deleteFromPallet(data):Observable<any> {
    return this.restService.delete(UrlModels.apiDeleteWaresFromInventory.replace('guid', data['taskId']).replace('waresCode', data['waresId']))
  }
  public checkIfWaresAvailable (data, documentGuid):Observable<any> {
    return this.restService.get(UrlModels.apiCheckAddWaresToTask.replace('{guid}', documentGuid).replace('{waresCode}', data['code']))
  }

  private _tasks: Object;
  get tasks() {return this._tasks}
  set tasks(value: Object) {this._tasks = value}

}
