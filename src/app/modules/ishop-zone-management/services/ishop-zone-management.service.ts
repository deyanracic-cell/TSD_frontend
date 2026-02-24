import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { Observable } from 'rxjs';
import { UrlModels } from '../../../models/urls.model';
import { map } from 'rxjs/operators';
import { hmsResponseHandler } from '../../../helpers/hmsHandler';

@Injectable()
export class IshopZoneManagementService {

  constructor(private rest: RestService) { }

  getZones(): Observable<IshopZoneManagementZoneModel[]> {
    return this.rest.get(UrlModels.apiIshopZoneManagement).pipe(map(hmsResponseHandler), map(r => r.result));
  }

  postZone(zone: IshopZoneManagementZoneModel): Observable<IshopZoneManagementZoneModel> {
    return this.rest.post(UrlModels.apiIshopZoneManagement, zone).pipe(map(hmsResponseHandler), map(r => r.result));
  }

  deleteZone(zone: IshopZoneManagementZoneModel): Observable<boolean> {
    return this.rest.delete(UrlModels.apiIshopZoneManagement, zone).pipe(map(hmsResponseHandler), map(r => r.result && r.result.count));
  }

  postZonesPriority(zones: Partial<IshopZoneManagementZoneModel>[]): Observable<IshopZoneManagementZoneModel[]> {
    return this.rest.post(UrlModels.apiIshopZoneManagementPriority, {zones}).pipe(map(hmsResponseHandler), map(r => r.result));
  }
}
