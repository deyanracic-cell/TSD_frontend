import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { map, switchMap, tap } from 'rxjs/operators';
import { hmsResponseHandler } from '../../../helpers/hmsHandler';
import { NewTaskTypes } from '../../../models/task-types.model';
import { TaskStatus } from '../../../models/task-status';

@Injectable({
  providedIn: 'root'
})
export class ReconciliationService {

  task$ = new BehaviorSubject(null);

  constructor(
    private restService: RestService,
  ) { }

  get userId() {
    return this.restService.auth['id']
  }

  getTasks(): Observable<Object> {
    return this.restService.get(UrlModels.apiGetTaskUser, {userid: this.userId})
      .pipe(map(hmsResponseHandler));
  }

  getTask(guid: string): Observable<Object> {
    return this.restService.get(UrlModels.apiGetTaskUserData.replace('{guid}', guid), {userid: this.userId})
      .pipe(
        map(hmsResponseHandler),
        switchMap(task => {
          return (task['docs'] && task['docs'].length) ?
            this.restService.get(
              UrlModels.apiReconciliation(task['docs'][0]['guid']),
              {userid: this.userId}
            ).pipe(
              map(hmsResponseHandler),
              map(res => ({...task, ...res, uid: task['docs'][0]['guid']})),
              tap(res => console.log(res))
            ) : throwError('Остутствуют выборки');
        })
      );
  }

  postTask(palletBarcode: string): Observable<Object> {
    return this.restService.post(UrlModels.apiGetTaskUser, {
      userid: this.userId,
      type: NewTaskTypes.reconciliation,
      palletBarcode: palletBarcode
    }).pipe(map(hmsResponseHandler));
  }

  setTaskStatus(guid: string, status: string|TaskStatus): Observable<Object> {
    return this.restService.put(
      UrlModels.apiGetTaskUserData.replace('{guid}', guid),
      {status: status, userid: this.userId}
    ).pipe(map(hmsResponseHandler));
  }

  /*
    waresBarcode– штрихкод товара;
    waresCount– количество товара;
    userid- номер пользователя.
   */
  reconciliationRows(ware: {
    waresBarcode: string,
    waresCount: number,
  }): Observable<Object> {
    return this.restService.post(UrlModels.apiReconciliationRows(this.task$.value.uid), {
      ...ware,
      userid: this.userId,
    }).pipe(hmsResponseHandler);
  }
}
