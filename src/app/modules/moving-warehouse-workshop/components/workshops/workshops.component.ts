import { ViewChild } from '@angular/core';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RequestBlockScreenComponent } from 'app/modules/shared/components/request-block-screen/request-block-screen.component';
import { filter, map, switchMap, tap } from "rxjs/operators";
import { IWorckshop } from '../../models/warehouse';
import { IHttpWares } from '../../models/wares';
import { ApiWarehouseService } from '../../services/api-warehouse.service';
import { StoreWarehouseService } from '../../store/store-warehouse.service';

@Component({
  selector: 'app-workshops',
  templateUrl: './workshops.component.html',
  styleUrls: ['./workshops.component.css']
})
export class WorkshopsComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;
  constructor(
    public store: StoreWarehouseService,
    public services: ApiWarehouseService,
    private router: Router,
    private route: ActivatedRoute,
  ) { }

  ngOnInit() {
    this.setInStoreWorkshopsOfWarehouse(this.store.createMovingFromWarehouse.guid)
  }

  setInStoreWorkshopsOfWarehouse(guid: string) {
    this.rbs.setDownloadScreen();
    this.services.getWorkshops(guid).subscribe((item) => {
      this.store.workshops = item.data;
      this.rbs.finalScreen();
    });
  }

  setMovingFormWarehouserInStore(item) {
    this.store.movingFromWarehouse = item.data
    this.rbs.finalScreen();
    this.router.navigate(['movements-wares'], { relativeTo: this.route.parent });
  }

  getActiveMovingFromWarehouse(code: number) {
    this.store.setCodeOfWorkshop(code);
    return this.services.getActiveMovingFromWarehouse({
      userid: this.store.createMovingFromWarehouse.userid,
      guid: this.store.createMovingFromWarehouse.guid,
      workshop: this.store.createMovingFromWarehouse.workshop
    })
  }

  onClickWorkshops(workshop: IWorckshop) {
    this.rbs.setDownloadScreen();
    this.store.selectedWorckshop = workshop
    this.getActiveMovingFromWarehouse(Number(workshop.code)).subscribe((res) => {
      if (Object.keys(res.data).length === 0) {
        this.startMovingFromWarehouse().subscribe((res) => this.setMovingFormWarehouserInStore(res))
      }else {
        this.setMovingFormWarehouserInStore(res)
      }
    })
  }

  startMovingFromWarehouse() {
    return this.services.createMovingFromWarehouse(this.store.createMovingFromWarehouse)
  }
}
