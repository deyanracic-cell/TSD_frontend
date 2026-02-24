import { Injectable } from '@angular/core'
import { documentTask, TaskInfo } from '../interfaces/task.interface'
import {
    formatDocument,
    documentWares,
    headerDoc,
    BeerItem,
} from '../interfaces/document.interface'
import { Observable } from 'rxjs/Observable'
import { UrlModels } from '../../../models/urls.model'
import { RestService } from '../../shared/services/rest.service'
import { map } from 'rxjs/operators'
import { hmsResponseHandler } from '../../../helpers/hmsHandler'
import { waresInfo } from '../interfaces/ware.interface'

@Injectable()
export class apiService {
    constructor(private _restService: RestService) {}
    public taskInfo: TaskInfo

    public createTask(
        tasktype: string,
        userID: number
    ): Observable<documentTask> {
        return this._restService
            .post(UrlModels.apiAlcoholAcceptanceCreateTask, {
                type: tasktype,
                userid: userID,
            })
            .pipe(map(hmsResponseHandler))
    }

    public getInfoActiveTask(task: string): Observable<headerDoc> {
        return this._restService
            .get(UrlModels.getActiveTask, {
                userid: this._restService.auth.id,
                type: task,
            })
            .pipe(map(hmsResponseHandler))
    }

    public getActiveDocument(guid: string): Observable<documentWares> {
        return this._restService
            .get(UrlModels.workToDocument.replace('{taskid}', guid))
            .pipe(map(hmsResponseHandler))
    }

    public addInDocument(
        taskid: string,
        beer: BeerItem
    ): Observable<documentWares> {
        const params = {
            taskid: taskid,
            waresid: beer.code,
            barcode: beer.barcode,
            amount: beer.amount,
            action: beer.operation,
            volume: beer.volume,
        }
        return this._restService
            .post(
                UrlModels.workToDocument.replace('{taskid}', taskid.toString()),
                params
            )
            .pipe(map(hmsResponseHandler))
    }

    public delWaresInDoc(
        taskid: string,
        id: string
    ): Observable<documentWares> {
        const params = {
            taskid,
            id
        }
        return this._restService
            .delete(
                UrlModels.workToDocument.replace('{taskid}', taskid.toString()),
                params
            )
            .pipe(map(hmsResponseHandler))
    }

    public completeTask(
        taskid: string,
        userId: any
    ): Observable<formatDocument> {
        return this._restService
            .put(
                UrlModels.sendDocument.replace('{taskid}', taskid.toString()),
                {
                    userid: userId,
                    status: 'DONE',
                }
            )
            .pipe(map(hmsResponseHandler))
    }

    public cancelTask(
        taskid: string,
        userId: any
    ): Observable<formatDocument> {
        return this._restService
            .put(
                UrlModels.sendDocument.replace('{taskid}', taskid.toString()),
                {
                    userid: userId,
                    status: 'CLOSE',
                }
            )
            .pipe(map(hmsResponseHandler))
    }
}
