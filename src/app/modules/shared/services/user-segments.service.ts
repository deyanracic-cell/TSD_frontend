import { Injectable } from '@angular/core';

import { UrlModels } from '../../../models/urls.model';
import { RestService } from './rest.service';
import { Observable } from 'rxjs/Observable';
import { Subject } from 'rxjs/Subject';
import { SystemMessageService } from './system-message.service';

@Injectable()
export class UserSegmentsService {
  private _segments: Array<any>;
  private _dataIsRecieved: boolean;
  private _dataRecieved: Subject<boolean>;
  private _mainstreamCode: string;
  private _mainstream: string;

  constructor(
    private _restService: RestService,
    private _systemMesService: SystemMessageService
  ) {
    this.getData();
    this._dataRecieved = <Subject<boolean>>new Subject();
  }

  private setDataRecieved(resp) {
    this._dataIsRecieved = resp;
    this._dataRecieved.next(resp);
  };

  private getData() {
    this._segments = [];
    this._restService.get(UrlModels.apiSegment.replace('{user_id}', this._restService.auth.id))
      .subscribe((res: any) => {
        if (!this._systemMesService.isError(res)) {
          this._segments = res['data'];
          this._mainstreamCode = res['mainstreamCode'];
          this._mainstream = res['mainstream'];
          this.setDataRecieved(true);
        }},
        (err: any) => this._systemMesService.systemErrorMessage = err);
  }

  get segments(): Array<any>{
    return this._segments;
  }

  get mainstreamCode(): string{
    return this._mainstreamCode;
  }

  get mainstream(): string{
    return this._mainstream;
  }

  public getSegmentByWareCode(wareCode: string): any {
    for (let i = 0; i < this._segments.length; i++) {
      if (this._segments[i].wareCode === wareCode) {
        return this._segments[i];
      }
    }
    return {};
  };

  get dataIsRecieved(): boolean{
    return this._dataIsRecieved;
  }

  get dataRecieved(): Observable<boolean>{
    return this._dataRecieved.asObservable();
  }
}
