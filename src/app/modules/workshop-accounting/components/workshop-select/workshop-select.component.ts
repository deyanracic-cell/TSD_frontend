import {Component, OnInit} from "@angular/core";
import {ActivatedRoute, Router} from "@angular/router";
import {WorkshopAccountingDataService} from "../../services/workshop-accounting-data.service";
import {IWorkshop} from "../../interfaces/workshop-accounting-api.interface";
import {NavigatorService} from "../../services/navigate.service";

@Component({
  selector: "app-shopaccounting",
  templateUrl: "./workshop-select.component.html",
  styleUrls: ["./workshop-select.component.css"],
})
export class WorkshopSelectComponent implements OnInit {
  _errorMsg: string;
  shopList: IWorkshop[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private dataService: WorkshopAccountingDataService,
    public navigateService: NavigatorService
  ) {}

  ngOnInit() {
    if (this.dataService.shop_List.length === 0) {
      this.router.navigate(["../"], {relativeTo: this.route})
    } else {
      this.shopList = this.dataService.shop_List
    }
  }

  onSelectShop(shopId: string): void {
    this.dataService.shopID = shopId
    this.router.navigate(["../selectProduct"], {
      queryParams: {
        planID: this.dataService.planID,
        shopID: this.dataService.shopID
      },
      relativeTo: this.route,
    });
  }
}
