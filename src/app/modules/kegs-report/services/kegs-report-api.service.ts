import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { RestService } from '../../shared/services/rest.service'
import { UrlModels } from 'app/models/urls.model'
import { IReport } from '../interfaces/report.interface'

@Injectable({
    providedIn: 'root'
  })
export class KegsReportService {
    constructor(private restService: RestService) {}

    getKegsReport(): Observable<IReport> {
        return this.restService.get(`${UrlModels.service1c}/kegs`)
    }
}
