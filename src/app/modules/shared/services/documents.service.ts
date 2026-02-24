import { Injectable } from '@angular/core';

import { Observable } from 'rxjs/Observable'

import { RestService } from './rest.service'

import { DocumentsUrls } from '../urls/documents.urls'

@Injectable()
export class DocumentsService {
  _currentDate: string;
  _currentTime: string;

  constructor(
    private restService: RestService
  ) { }

  set currentDate(value: string) {
    this._currentDate = value;
  }

  get currentDate(): string {
    return this._currentDate;
  }

  set currentTime(value: string) {
    this._currentTime = value;
  }

  get currentTime(): string {
    return this._currentTime;
  }

  getTaskDocument(guid: string): Observable<any> {
    const params: Object = {
      controller: guid
    }

    return this.restService.get(DocumentsUrls.getTaskDocument, params)
  }

  getTaskDocumentsList(userid = this.restService.auth.id): Observable<any> {
    const params: Object = {
      userid: userid
    }

    return this.restService.get(DocumentsUrls.getTaskDocumentsList, params)
  }

  changeTaskStatus(guid: string, status: string, userid = this.restService.auth.id): Observable<any> {
    const params: Object = {
      controller: guid,
      status: status,
      userid: userid
    }

    return this.restService.put(DocumentsUrls.changeTaskStatus, params)
  }

  changeTaskStatusToNext(guid: string, userid = this.restService.auth.id): Observable<any> {
    const params: Object = {
      controller: guid,
      userid: userid,
      nextstatus: true,
      status: 'wait'
    }

    return this.restService.put(DocumentsUrls.changeTaskStatusToNext, params)
  }

  cancelTask(guid: string, userid = this.restService.auth.id): Observable<any> {
    const params: Object = {
      controller: guid,
      userid: userid,
      canceltask: true,
      status: 'wait'
    }

    return this.restService.put(DocumentsUrls.cancelTask, params)
  }

}
