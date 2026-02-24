import { Injectable } from '@angular/core';
// <<<<<<< HEAD:src/app/services/zones.service.ts

import { RestService } from '../../../modules/shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';

// =======
// import { UrlModels } from '../../../models/urls.model';
// >>>>>>> wt-module:src/app/modules/workers-tracking/services/zones.service.ts
import { Observable } from 'rxjs/Observable';
// import { RestService } from "../../shared/services/rest.service";

@Injectable()
/**
 * Сервис для получения списка зон магазина
 */
export class ZonesService {

  private _zoneList: any = {};
  private _zoneReal: any = [];

  constructor(private _restService: RestService) {
    this.fillZoneList();
  }

  private fillZoneList() {
    return this._restService
      .get(UrlModels.apiZones)
      .subscribe(
        (res: any) => {
          if (res.error === false) {
            for (const item of res.data){
              if (!this._zoneList[item.eventID]) {
                this._zoneList[item.eventID] = {};
              }
              if (!this._zoneList[item.eventID][item.controllerID]) {
                this._zoneList[item.eventID][item.controllerID] = {};
              }

              this._zoneList[item.eventID][item.controllerID] = {
                'zoneName': item.zoneName,
                'zoneCode': item.zoneCode,
                'eventCode': item.eventName,
                'color': item.color
              };
               
              if (item.eventName !== 'LEAVE' && this._zoneReal.indexOf(item.zoneName) === -1) {
                this._zoneReal.push(item.zoneName);
              }
            }
          }
        },
        (err: any) => console.error(err)
      );
  };

  get zoneReal(): any{
    return this._zoneReal;
  }

  public getZoneName(code: string, ctrl: string): string {
    if (this._zoneList[code] && this._zoneList[code][ctrl]) {
      return this._zoneList[code][ctrl]['zoneName'];
    } else {
      return 'нет данных';
    }
  }
  
  public getZoneColor(code: string, ctrl: string): string {
    if (this._zoneList[code] && this._zoneList[code][ctrl]) {
      return this._zoneList[code][ctrl]['color'];
    } else {
      return 'нет данных';
    }
  }

  public getEventCode(code: string, ctrl: string): string {
    if (this._zoneList[code] && this._zoneList[code][ctrl]) {
      return this._zoneList[code][ctrl]['eventCode'];
    } else {
      return '';
    }
  }

  public listEventCodes(): string {
    return Object.keys(this._zoneList).join(',');
  };
}
