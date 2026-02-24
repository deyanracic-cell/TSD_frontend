import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { RequestBlockScreenComponent } from "app/modules/shared/components/request-block-screen/request-block-screen.component";
import { RestService } from "app/modules/shared/services/rest.service";
import { OutsourcingApplicationStoreService } from "../../services/outsourcing-application-store.service";
import { MonthData } from "../../models/outsourcing-application.models";
import { OtsoursingApplicationEnum } from "app/models/outsourcing-application.enum";

@Component({
  selector: "app-months",
  templateUrl: "./months.component.html",
  styleUrls: ["./months.component.css"],
})
export class OutsourcingApplicationMonthsComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent;

  monthList: MonthData[];

  constructor(
    public _restService: RestService,
    public store: OutsourcingApplicationStoreService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.monthList = [];
    this.loadMonths();
  }

  private loadMonths(): void {
    this.rbs.setDownloadScreen();
    const countMonths = OtsoursingApplicationEnum.month; // Кол-во месяцев наперед
    const currentDate = new Date();
    for (let i = 0; i < countMonths; i++) {
      const newDate = currentDate;
      newDate.setMonth(currentDate.getMonth() + i);
      this.monthList.push({
        number: newDate.getMonth(),
        name: newDate.toLocaleString("default", { month: "long" }),
      });
    }
    this.rbs.finalScreen();
  }

  public selectMonth(month: MonthData): void {
    if (!month) return;
    this.store.month = month;
    this.router.navigate(["application"], { relativeTo: this.route.parent });
  }
}
