import { Injectable } from '@angular/core'
import { Observable } from 'rxjs/Observable'
import { RestService } from '../../shared/services/rest.service'
import { UrlModels } from '../../../models/urls.model'
import {IResponceHeader, ITask, IRecalculation, Segments, Segment, SegmentCode} from '../interfaces/simple-inventory-api.interface'
import { NewTaskTypes } from 'app/models/task-types.model'
import {ActivatedRoute, Router} from "@angular/router";

@Injectable()
export class SimpleInventoryApiServices {

  private userid = ''

  constructor(
    private rest: RestService,
    private router: Router,
    private route: ActivatedRoute) {
    this.userid = this.rest.auth.id
  }

  getSegment(): Observable<Segments> {
    return this.rest.get(UrlModels.segmentTask.replace(':user_id', this.rest.auth.id), {});
  }

  getTask(tastType: string): Observable<any> {
    return this.rest.get(UrlModels.inventoryTask
      .replace('{user_id}', this.rest.auth.id)
      .replace('{type}', tastType), {});
  }

  getTaskData(taskType: string, segment?: SegmentCode[]): Observable<ITask> {
    if (segment && segment.length > 0) {
      return this.rest.post(UrlModels.getActiveTask, {
        userid: this.userid,
        type: taskType,
        segments: segment
      });
    } else {
      return this.rest.post(UrlModels.getActiveTask, {
        userid: this.userid,
        type: taskType
      });
    }
  }

  getTaskProducts(id: string): Observable<IRecalculation> {
    return this.rest.get(`${UrlModels.service1c}/docs/recalculation/${id}`)
  }

  recalculationDocument(recalculationID: string): Observable<IRecalculation> {
    return this.rest.get(`${UrlModels.service1c}/docs/prerecalculation/${recalculationID}`)
  }

  addProductToDocument(id: string, waresBarcode: string, waresCount: number): Observable<IResponceHeader> {
    const params = {
      userid: this.userid,
      waresBarcode,
      waresCount,
      waresMark: []
    }
    return this.rest.post(`${UrlModels.service1c}/docs/recalculation/${id}/rows`, params)
  }

  deleteProductFromDocument(id: string, productCode: string): Observable<IResponceHeader> {
    return this.rest.delete(`${UrlModels.service1c}/docs/recalculation/${id}/wares/${productCode}`)
  }

  completeTask(taskid: string): Observable<IResponceHeader> {
    return this.rest.put(
      UrlModels.sendDocument.replace('{taskid}', taskid.toString()),
      {
        userid: this.userid,
        status: 'DONE',
      })
  }

  public cancelTask(taskId: string): Observable<IResponceHeader> {
    return this.rest.put(
      UrlModels.sendDocument.replace('{taskid}', taskId.toString()),
      {
        userid: this.userid,
        status: "CLOSE",
        skipCheck: false,
      }
    )
  }
}
