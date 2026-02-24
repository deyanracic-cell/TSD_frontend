import { Component, OnInit, ViewChild } from '@angular/core';
import { StoreWarehouseService } from '../../store/store-warehouse.service';
import { ApiWarehouseService } from '../../services/api-warehouse.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { IWarehouseRequirement } from '../../models/warehouse';


@Component({
  selector: 'app-warehouse-requirements-list',
  templateUrl: './warehouse-requirements-list.component.html',
  styleUrls: ['./warehouse-requirements-list.component.css']
})
export class WarehouseRequirementsListComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;
  constructor(
    public store: StoreWarehouseService,
    public services: ApiWarehouseService,
    private router: Router,
    private route: ActivatedRoute,
  ) { }

  ngOnInit() {
    this.setInStoreDocumentsRequirementToWrehouse();
  }

  isDataTomorrow(date){
    const currentDate = new Date(new Date().getTime() + 24 * 60 * 60 * 1000)
    const day = currentDate.getDate()
    const month = currentDate.getMonth() + 1
    const year = currentDate.getFullYear()
    const dateTomorrow = year + "-" + month + "-" + day
    const dateRequirement = String(parseInt(date.split("T")[0].split("-")[0])) + "-" +
           String(parseInt(date.split("T")[0].split("-")[1])) + "-" +
           String(parseInt(date.split("T")[0].split("-")[2]))

    return  dateTomorrow === dateRequirement;
  }

  sortWarehouseRequirements(){
    this.store.warehouseRequirements.sort((a, b) => {
      if (Date.parse(a.date) < Date.parse(b.date)) {
        return 1;
      }
      if (Date.parse(a.date) > Date.parse(b.date)) {
        return -1;
      }
      return 0;
    })
  }

  setInStoreDocumentsRequirementToWrehouse() {
    this.rbs.setDownloadScreen();
    this.services.getWarehouseRequirements().subscribe((warehouseRequirements) => {
      this.store.warehouseRequirements = warehouseRequirements.data;
      this.sortWarehouseRequirements();
      this.rbs.finalScreen();
    });
  }

  redirectToWorkshops(warehouseRequirement: IWarehouseRequirement) {
    this.setRequirementInStorage(warehouseRequirement);
    this.store.updateGuidMovingFromTheWarehouse(warehouseRequirement.guid);
    this.router.navigate(['workshops'], { relativeTo: this.route.parent });
  }

  setRequirementInStorage(warehouseRequirement: IWarehouseRequirement){
    this.store.warehouseRequirement = warehouseRequirement
  }
}
