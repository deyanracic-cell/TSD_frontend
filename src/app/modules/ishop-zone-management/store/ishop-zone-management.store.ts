import { Injectable } from '@angular/core';
import { IshopZoneManagementService } from '../services/ishop-zone-management.service';
import { finalize, map, switchMap, tap } from 'rxjs/operators';
import { SystemMessageService } from '../../shared/services/system-message.service';
import { from } from 'rxjs';
import { toPromise } from 'rxjs-compat/operator/toPromise';
import { RequestBlockScreenService } from '../../shared/services/request-block-screen.service';

@Injectable()
export class IshopZoneManagementStore {

  private _zones: {data: {[id: string]: IshopZoneManagementZoneModel}, order: string[]} = {
    data: {},
    order: [],
  };

  private _zonesLoading = false;

  get zones(): IshopZoneManagementZoneModel[] {
    return this._zones.order.map(id => this._zones.data[id]);
  }
  getZone(id: string): IshopZoneManagementZoneModel {
    return this._zones.data[id] || null;
  }
  get zonesLoading() {
    return this._zonesLoading;
  }

  constructor(
    private service: IshopZoneManagementService,
    private messenger: SystemMessageService,
    private rbs: RequestBlockScreenService,
  ) {}

  getZones(): Promise<IshopZoneManagementZoneModel[]> {
    this.setZonesLoading(true);
    return this.service.getZones()
      .pipe(
        tap(
          zones => this.setZones(zones),
          err => {
            this.setZones([]);
            this.messenger.systemErrorMessage = err.message || err;
          }
        ),
        map(() => this.zones),
        finalize(() => this.setZonesLoading(false)),
      ).toPromise();
  }

  postZone(zone: IshopZoneManagementZoneModel): Promise<IshopZoneManagementZoneModel> {
    this.setZonesLoading(true);
    return this.service.postZone(zone)
      .pipe(
        switchMap(z => from(this.getZones().then(() => z))),
        finalize(() => this.setZonesLoading(false)),
      )
      .toPromise();
  }

  postZonesPriority(zones: IshopZoneManagementZoneModel[]): Promise<IshopZoneManagementZoneModel[]> {
    this.setZonesLoading(true);
    return this.service.postZonesPriority(zones.map((z, i) => ({id: z.id, priority: i + 1})))
      .pipe(
        tap(data => this.setZones(data)),
        finalize(() => this.setZonesLoading(false)),
      ).toPromise();
  }

  deleteZone(zone: IshopZoneManagementZoneModel): Promise<boolean> {
    this.setZonesLoading(true);
    return this.service.deleteZone(zone)
      .pipe(
        switchMap(z => from(this.getZones().then(() => z))),
        finalize(() => this.setZonesLoading(false)),
      )
      .toPromise();
  }

  private setZones(zones: IshopZoneManagementZoneModel[]): void {
    this._zones = {
      data: {},
      order: [],
    };
    zones.forEach(zone => {
      this._zones.order.push(zone.id);
      this._zones.data[zone.id] = zone;
    })
  }

  private setZonesLoading(value: boolean): void {
    this._zonesLoading = value;
    if (value)
      this.rbs.setDownloadScreen();
    else
      this.rbs.finalScreen();
  }
}
