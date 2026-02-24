import { Injectable } from '@angular/core';
import { TaskStatus } from 'app/models/task-status';
import { UrlModels } from 'app/models/urls.model';
import { RestService } from 'app/modules/shared/services/rest.service';
import { Observable } from 'rxjs';
import { WriteOffMarksApi } from '../interfaces/write-off-marks-api.interface';
import { Ware, HttpFoundDocuments, HttpDocumentTask, HttpWares, DocumentTask } from '../models/write-off-marks.models';

@Injectable()
export class WriteOffMarksApiService implements WriteOffMarksApi {
  private userid = ''

  constructor(private rest: RestService) {
    this.userid = this.rest.auth.id
  }

  /**
   * Поиск задания списания марок для текущего пользователя.
   * @returns {Observable<HttpFoundDocuments>}
   */
   findTask(): Observable<HttpFoundDocuments> {
    return this.rest.get(UrlModels.service1c + `/docs/task?type=writeOffMarks&userid=${this.userid}`)
  }

  /**
   * Создает задание списания марок и возвращает его данные.
   * @returns {Observable<HttpDocumentTask>}
   */
  createTask(): Observable<HttpDocumentTask> {
    return this.rest.post(
      UrlModels.service1c + '/docs/task',
      {
        userid: this.userid,
        type: 'writeOffMarks'
      }
    )
  }

  setTaskStatus(task: DocumentTask, status: TaskStatus): Observable<HttpDocumentTask> {
    return this.rest.put(
      UrlModels.service1c + `/docs/task/${task.guid}`,
      {
        status: status,
        userid: this.userid
      })
  }
  getTaskWares(task: DocumentTask): Observable<HttpWares> {
    return this.rest.get(UrlModels.service1c + `/docs/task/${task.guid}/wares`)
  }
  addMark(task: DocumentTask, mark: string): Observable<HttpWares> {
    return this.rest.post(
      UrlModels.service1c + `/docs/task/${task.guid}/wares`,
      { mark })
  }

  delWare(task: DocumentTask, ware: Ware): Observable<HttpWares> {
    return this.rest.delete(
      UrlModels.service1c + `/docs/task/${task.guid}/wares`,
      {
        code: ware.code
      }
    )
  }

  delMark(task: DocumentTask, ware: Ware, mark: string): Observable<HttpWares> {
    return this.rest.delete(
      UrlModels.service1c + `/docs/task/${task.guid}/wares`,
      {
        code: ware.code,
        mark: mark
      }
    )
  }

}
