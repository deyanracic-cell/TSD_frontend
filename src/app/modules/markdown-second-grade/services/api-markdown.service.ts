import {Injectable} from '@angular/core';
import {UrlModels} from 'app/models/urls.model';
import {Observable} from 'rxjs/Rx';
import {RestService} from "../../shared/services/rest.service";
import {
  IHttpAddWare, IHttpAddWareResponse, IHttpGetUserTask,
  IHttpMarkdownDocWares,
  IHttpStartUserTaskResponse, IHttpUserTaskDetailsResponse
} from "../models/markdown";

@Injectable({
  providedIn: 'root'
})
export class ApiMarkdownService {

  constructor(private rest: RestService) {
  }

  startTask(userid: string, ):
    Observable<IHttpStartUserTaskResponse> {
    return this.rest.post(UrlModels.markdownStartTask(userid),
      {
        userid: userid,
        type: "revaluationSecondGrade"
      });
  }

  cancelTask(guid: string, userid: string):
    Observable<IHttpStartUserTaskResponse> {
    return this.rest.put(UrlModels.markdownUserCancelTasks(guid),
      {
        userid: userid,
        status: "CLOSE",
        skipCheck: false
      });
  }

  finishTask(guid: string, userid: string):
      Observable<IHttpStartUserTaskResponse> {
    return this.rest.put(UrlModels.markdownUserCancelTasks(guid),
        {
          userid: userid,
          status: "DONE",
          skipCheck: false
        });
  }

  goodsReplacementList(guid: string): Observable<IHttpMarkdownDocWares> {
    return this.rest.get(UrlModels.markdownGoodsReplacementList(guid));
  }

  docWares(guid: string, userid: string): Observable<IHttpMarkdownDocWares> {
    return this.rest.get(UrlModels.markdownDocWares(guid),
      {guid: guid,});
  }

  addWare(guid: string, body: IHttpAddWare): Observable<IHttpAddWareResponse> {
    return this.rest.post(UrlModels.markdownAddWare(guid), body);
  }

  deleteWare(guid: string, guidLine: string): Observable<IHttpAddWareResponse> {
    return this.rest.delete(UrlModels.markdownDeleteWare(guid, guidLine));
  }

  getUserTask(userid: string): Observable<IHttpGetUserTask> {
    return this.rest.get(UrlModels.markdownTasks, {userid: userid});
  }

  getUserDetails(userid: string, guid: string): Observable<IHttpUserTaskDetailsResponse> {
    return this.rest.get(UrlModels.markdownTasksDetails(guid), {userid: userid});
  }


}
