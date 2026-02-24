import {Component, OnDestroy, OnInit} from "@angular/core";
import {WorkshopAccountingApiService} from "../../services/workshop-accounting-api.service";
import {RequestBlockScreenService} from "../../../shared/services/request-block-screen.service";
import {ActivatedRoute, Router} from "@angular/router";
import {DatePipe} from "@angular/common";
import {IProductPlan, IProductPlanList, IWorkshop} from "../../interfaces/workshop-accounting-api.interface";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {catchError, finalize, map, takeUntil} from "rxjs/operators";
import {WorkshopAccountingDataService} from '../../services/workshop-accounting-data.service'
import {EMPTY, Subject} from "rxjs";
import {NavigatorService} from "../../services/navigate.service";

@Component({
  selector: "app-shopaccounting",
  templateUrl: "./workshop-accounting.component.html",
  styleUrls: ["./workshop-accounting.component.css"],
  providers: [DatePipe]
})
export class WorkshopAccountingComponent implements OnInit, OnDestroy {
  _productPlans: IProductPlan[] = [];
  _errorMsg: string;

  private destroy$ = new Subject<void>();

  constructor(
    private api: WorkshopAccountingApiService,
    private rbs: RequestBlockScreenService,
    private router: Router,
    private route: ActivatedRoute,
    private sms: SystemMessageService,
    private datePipe: DatePipe,
    private dataService: WorkshopAccountingDataService,
    public navigateService: NavigatorService
  ) {}

  ngOnInit() {
    this.getProductPlansList();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private getProductPlansList(): void {
    this.rbs.setDownloadScreen();
    this.api.getProductPlanList().pipe(
      takeUntil(this.destroy$),
      map((res: IProductPlanList) => res.data.filter((data: IProductPlan) => this.isDateTodayOrFuture(data.period))),
      catchError(err => {
        this.sms.systemErrorMessage = err.message || err.mes || err
        return EMPTY
      }),
      finalize(() => {
        this.rbs.finalScreen();
      })
    ).subscribe({
      next: (data: IProductPlan[]) => {
        this._productPlans = data;
      }
    })
  }

  isDateTodayOrFuture(dateStr: string): boolean {
    const inputDate = new Date(dateStr);
    const today = new Date();
    const inputDateOnly = new Date(
      inputDate.getFullYear(),
      inputDate.getMonth(),
      inputDate.getDate()
    );
    const todayOnly = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );
    return inputDateOnly >= todayOnly;
  }

  public formattedDate(date: string): string {
    return this.datePipe.transform(date, 'dd-MM-yyyy');
  }

  private saveShopList(shopList: IWorkshop[]) {
    this.dataService.shop_List = shopList
  }

  onSelectProductPlans(id: string, shopList: IWorkshop[]): void {
    this.saveShopList(shopList)
    this.dataService.planID = id
    this.router.navigate(["selectShop"], {
      queryParams: {
        planID: id,
      },
      relativeTo: this.route.parent,
    });
  }
}
