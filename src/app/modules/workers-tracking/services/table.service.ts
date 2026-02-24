import {Injectable} from '@angular/core';
import {Observable} from 'rxjs/Rx';
// <<<<<<< HEAD:src/app/services/table.service.ts

import {RestService} from '../../../modules/shared/services/rest.service';
import {UrlModels} from '../../../models/urls.model';
// =======
// import { RestService } from '../../shared/services/rest.service';
// import { UrlModels } from '../../../models/urls.model';
// >>>>>>> wt-module:src/app/modules/workers-tracking/services/table.service.ts
import {DirectionsService} from './directions.service';
import {DatePipe} from '@angular/common';

@Injectable()
export class TableService {
  datePipe = new DatePipe('en-US');
  isDateSubtractedMap: object = {};

  constructor(
    private _restService: RestService,
    private _directionsService: DirectionsService
  ) {
  }

  public setTime(code: any,
                 type: string,
                 presence: number,
                 night: number,
                 day: string,
                 timeStart: string = null,
                 timeEnd: string = null): Observable<any> {
    const params: Object = {
      data: [{
        userid: this._restService.auth.id,
        day: day,
        controller: 'set1c',
        guid: code,
        PresenceView: type,
        Presence: presence,
        Night: night,
        TimeEnd: timeEnd,
        TimeStart: timeStart
      }]
    };

    const s: string = UrlModels.apiTrackingTable1c
      .replace('{user_id}', this._restService.auth.id)
      .replace('{day}', day.toString()).toString()
      .replace('{directions}', this._directionsService.streamCode);

    return this._restService
      .post(s, params);
  }

  public newSetTime(item: any, direction: any): Observable<any> {
    const params: Object = {
      data: [{
        guid: item.code,
        PresenceView: item.type,
        Presence: item.presence,
        Night: item.night,
        TimeEnd: item.timeEnd,
        TimeStart: item.timeStart,
        deviationsCode: item.deviationsCode,
        deviationsText: item.deviationsText,
        PresenceSKUD: item.PresenceSKUD
      }]
    };

    return this._restService
      .post(UrlModels.apiTrackingTable1c
          .replace('{user_id}', this._restService.auth.id)
          .replace('{day}', item.date)
          .replace('{directions}', direction),
        params);
  }

  public apiSetTime(item: any, direction = this._directionsService.streamCode): Observable<any> {
    const params: Object = {
      user_id: this._restService.auth.id,
      day: item.date,
      direction: direction,
      code: item.code,
      presence_view: item.type ? item.type : '',
      presence: isNaN(parseInt(item.presence)) ? null : item.presence || 0,
      night: isNaN(parseInt(item.night)) ? null : item.night || 0,
      PresenceSKUD: item.PresenceSKUD,
      NightSKUD: isNaN(parseInt(item.NightSKUD)) ? null : item.NightSKUD || 0,
    };
    if (item.deviationsCode) {
      params['deviations_code'] = item.deviationsCode;
    }
    if (item.deviationsText) {
      params['deviations_text'] = item.deviationsText;
    }
    if (item.scheduleCode) {
      params['scheduleCode'] = item.scheduleCode;
    }
    if (item.scheduleText) {
      params['scheduleText'] = item.scheduleText;
    }
    if (item.timeEnd) {
      params['time_end'] = item.timeEnd;
    }
    if (item.timeStart) {
      params['time_start'] = item.timeStart;
    }
    return this._restService.post(UrlModels.apiSendConformation, params);
  }

  public getListComeLeaveSKUD(CardNumber: any, TimeStart: any, TimeEnd: any): Observable<any> {
    const params: Object = {
      CardNumber: CardNumber,
      TimeStart: TimeStart,
      TimeEnd: TimeEnd
    };

    return this._restService
      .get(
        UrlModels.apiListComeLeaveSkud,
        params);
  }

  public getSKUD(item: any): Observable<any> {
    const params: any = {
      userid: this._restService.auth.id,
      CardNumber: item.proxy,
      TimeEnd: item.timeEnd,
      TimeStart: item.timeStart
    };

    return this._restService
      .get(
        UrlModels.apiTrackingTableSKUD,
        params);
  }

  public getDirections(userId: any): Observable<any> {
    const params: Object = {
      userId: userId
    };

    return this._restService
      .get(UrlModels.apiDirections.replace('{user_id}', this._restService.auth.id),
        params);
  }

  public getHoursForDirections(date, direction): Observable<any> {
    // const end: Date = new Date(date);
    // end.setDate(end.getDate() + 1);
    const params = {
      day: this.datePipe.transform(date, 'yyyy-MM-dd'),
      // begin: this.datePipe.transform(date, 'yyyy-MM-ddT05:00:00'),
      // end: this.datePipe.transform(end, 'yyyy-MM-ddT07:00:00'),
      direction: direction,
      user_id: this._restService.auth.id,
    };
    return this._restService.get(UrlModels.apiSkudGetHoursForDirection, params);
  }

  public autocomplete(date: Date): Observable<any> {
    return this._restService.get(UrlModels.apiSkudAutocomplete, {date: this.datePipe.transform(date, 'yyyy-MM-dd')});
  }

  public setDate(dateStr: string): Date {
    const now = new Date();
    const offset = '+' + ('0' + (-1 * now.getTimezoneOffset() / 60).toString()).substr(-2) + '00';
    return new Date(dateStr + offset);
  }

  public getEditStatus(userId: string, requestDate: string, directionCode: string) {
    const url = UrlModels.service1c + `/employees/worktime/fact/${userId}/${requestDate}/${directionCode}`;
    return this._restService.get(url);
  }
}
