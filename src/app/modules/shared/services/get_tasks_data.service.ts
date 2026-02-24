import { Injectable } from '@angular/core';
import { RestService } from './rest.service';
import { Observable } from 'rxjs/Observable';
import { UrlModels } from '../../../models/urls.model';

@Injectable()
export class GetTasksDataService {

  constructor(private _restService: RestService) { }

  public get(user_id, tasks_to_get: Array<string>): Observable<any> {
    return this._restService.get(UrlModels.apiMakeNewTaskShip, {userid: user_id, type: tasks_to_get.join(',')} )
  }
}
