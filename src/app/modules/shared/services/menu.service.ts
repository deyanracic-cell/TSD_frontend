import { Injectable } from '@angular/core';

import { Observable } from 'rxjs/Observable';

import { Menu } from '../../menu/components/menu';
import { RestService } from './rest.service';
import { UrlModels } from '../../../models/urls.model';
import { Presets } from '../../../common/presets';

import { TasksModel } from '../../../models/tasks.model';

@Injectable()
export class MenuService {

  private _menuList: Array<Menu>;
  private _isExists: boolean;
  public _modulesList: Array<any>;

  private _alternativeUsage: boolean;
  get alternativeUsage(): boolean { return this._alternativeUsage; }
  set alternativeUsage(value: boolean) { this._alternativeUsage = value; }

  private _lastTypecode: string;
  get lastTypecode(): string { return this._lastTypecode; }
  set lastTypecode(value: string) { this._lastTypecode = value; }

  constructor (
    private restService: RestService
  ) {
    this._alternativeUsage = false;
    this._menuList = [];
    this._isExists = false;
  }

  get menuList(): Array<Menu> { return this._menuList; }
  set menuList(menuList: Array<Menu>) {
    this._menuList = menuList;
    this._isExists = true;
  }

  get isExists(): boolean { return this._isExists; }
  set isExists(value: boolean) { this._isExists = value; }

  get modulesList(): Array<any> { return this._modulesList; }
  set modulesList(value: Array<any>) { this._modulesList = value; }

  public getMenuList(): Array<Menu> {
    return this._menuList;
  }

  public setMenuList(menuList: Array<Menu>): void {
    this._menuList = menuList;
    this._isExists = true;
  }

  isAndroidCheck() {
    const idxAndroid: any = navigator.userAgent.indexOf('Android');
    const idxGoogle: any = navigator.vendor.indexOf('Google');
    const ver: any = parseInt((/WebKit\/([0-9]+\D[0-9]+)/.exec(navigator.appVersion) || 0)[1], 10) || void 0;

    return !!(idxAndroid && idxGoogle === 0 && ver);
  }

  getMenu(): Observable<any> {
    return this.restService.get(UrlModels.userTaskTypes.replace(':user_id', this.restService.auth.id), {});
  }

  /**
   * Return an object from TasksModeul with title and icon name from material.
   * @param typecode from 1S
   */
  getObjectFromTasksModel(typecode: string): Object {
    for (const item of TasksModel) {
      if (item.typecode === typecode) {
        return item;
      }
    }

    return null;
  }
}
