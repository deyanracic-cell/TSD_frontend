import {Component, ElementRef, OnDestroy, OnInit, ViewChild} from "@angular/core";
import {WorkshopAccountingApiService} from "../../services/workshop-accounting-api.service";
import {catchError, finalize, map, switchMap, takeUntil, tap} from "rxjs/operators";
import {RequestBlockScreenService} from "../../../shared/services/request-block-screen.service";
import {ActivatedRoute} from "@angular/router";
import {
  IContainerList,
  IContainer,
  IWares,
  IReleaseReflection,
  IProductPlan,
  IReleaseReflectionList,
  IWeigth,
  WaresInAndOutWorkshop,
  IWorkshopV2
} from "../../interfaces/workshop-accounting-api.interface";
import {SystemMessageService} from "app/modules/shared/services/system-message.service";
import {WorkshopReleaseOutWorkshopComponent} from "./workshop-releaseOutWorkshop/workshop-releaseOutWorkshop.component";
import {DomSanitizer, SafeUrl} from "@angular/platform-browser";
import {EMPTY, of, Subject} from "rxjs";
import {WorkshopAccountingDataService} from "../../services/workshop-accounting-data.service";
import {LoginService} from "../../../shared/services/login.service";
import {NavigatorService} from "../../services/navigate.service";

@Component({
  selector: "app-shopaccounting",
  templateUrl: "./workshop-release.component.html",
  styleUrls: ["./workshop-release.component.css"],
})
export class WorkshopReleaseProductComponent implements OnInit, OnDestroy  {
  @ViewChild(WorkshopReleaseOutWorkshopComponent) workshopReleaseOutWorkshopComponent!: WorkshopReleaseOutWorkshopComponent;
  @ViewChild('scrollContainer') scrollContainer!: ElementRef;

  private destroy$ = new Subject<void>();

  _productPlan: string; // документ
  _shop: string; // цех
  _containersList: IContainer[]; // список тары
  _waresid: string; // номеклатура
  _containerWeight = 0; // вес контейнера
  _grossWeight = 0; // бруто
  _netWeight = 0; // нетто
  _waresPlan: IWares;
  _errorMsg: string;
  _releaseReflecionList: IReleaseReflection[] = [];
  _selectedContainer: IContainer = {
    id: '',
    name: '',
    weight: 0,
    photo: '',
  };
  workshopWeight: WaresInAndOutWorkshop;
  inWorkshop: IWorkshopV2[] = [];
  checkGrossWeight = false;
  base64Image: SafeUrl;
  canScrollLeft = false;
  canScrollRight = true;
  public _showMainWindows = true;
  tareCount: number = 2;
  isTareCjousing: boolean = false;

  constructor(
    private api: WorkshopAccountingApiService,
    private route: ActivatedRoute,
    private rbs: RequestBlockScreenService,
    private sms: SystemMessageService,
    private sanitizer: DomSanitizer,
    private dataService: WorkshopAccountingDataService,
    public loginService: LoginService,
    public navigateService: NavigatorService
  ) {}

  ngOnInit() {
    window.scrollTo(0, 0);
    this.route.queryParams.pipe(
      takeUntil(this.destroy$),
      tap(param => {
        if (!this.dataService.planID && !this.dataService.shopID && !this.dataService.waresID) {
          this.dataService.shopID = param.shopID;
          this.dataService.planID = param.planID;
          this.dataService.waresID = param.wareID;
        }
        this._shop = this.dataService.shopID
        this._productPlan = this.dataService.planID
        this._waresid = this.dataService.waresID
      }),
      switchMap(param => {
        if (this.dataService.productPlan && this.dataService.productPlan.id === this.dataService.planID) {
          return of(this.dataService.productPlan);
        } else {
          return this.dataService.getPlan(this._productPlan);
        }
      })
    ).subscribe({
      next: (data: IProductPlan) => {
        this._waresPlan = data.wares.find((ware: IWares) => ware.workshop.id === this._shop
          && ware.code === this.dataService.waresID)
        this.displayWeightToWorkshop()
        if (!this._waresPlan) {
          this.sms.systemErrorMessage = 'Товар не найден'
          throw new Error('Товар не найден');
        }
        this.getContainersList();
        this.getProductPlan();
        this._showMainWindows = true;
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  scrollRight() {
    const el = this.scrollContainer.nativeElement;
    el.scrollBy({ left: 120, behavior: 'smooth' });
    setTimeout(() => this.updateScrollButtons(), 300); // подождать, пока прокрутка завершится
  }

  scrollLeft() {
    const el = this.scrollContainer.nativeElement;
    el.scrollBy({ left: -120, behavior: 'smooth' });
    setTimeout(() => this.updateScrollButtons(), 300);
  }

  updateScrollButtons() {
    const el = this.scrollContainer.nativeElement;
    this.canScrollLeft = el.scrollLeft > 0;
    this.canScrollRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
  }

  public displayWeightToWorkshop() {
    this.workshopWeight = this.dataService.listWaresWithWorkshop
      .reduce((acc: WaresInAndOutWorkshop, wareInfo: WaresInAndOutWorkshop) => {
        if (wareInfo.code === this._waresPlan.code) {
          acc = wareInfo
        }
        return acc;
      })
    this.inWorkshop = this.workshopWeight.inWorkshop
      .filter((workshop: IWorkshopV2) => workshop.id !== this._shop)
  }

  public calBrutto(weightCont: number, netto: number): number {
    return (weightCont || netto) < 0 ? 0 : this.roundTo(weightCont + netto, 3);
  }

  /// список доступной тары для взвешивания.
  private getContainersList(): void {
    this.api.getContainerList(this._waresid)
      .pipe(
        takeUntil(this.destroy$),
        map((res: IContainerList) => {
          return {
            ...res,
            data: res.data.map((container: IContainer) => ({
              ...container,
              photo: this.sanitizer.bypassSecurityTrustResourceUrl(`data:image/jpeg;base64, ${container.photo}`)
            }))
          };
        }),
        catchError(err => {
          this.sms.systemErrorMessage = "Проблема с доступом к информации о тарах"
          return EMPTY
        }),
        finalize(() => this.rbs.finalScreen())
      )
      .subscribe({
        next: (res: IContainerList) => {
          this._containersList = res.data;
        },
      })
  }

  /// Получение веса тары.
  public setWeightContainer(item: IContainer) {
    if (this._selectedContainer) {
      if (this._selectedContainer.id === item.id) {
        this.isTareCjousing = true;
        this.tareCount = this.tareCount + 1
        this._containerWeight = parseFloat((this._containerWeight + item.weight).toFixed(2))
      } else {
        this.isTareCjousing = false;
        this.tareCount = 1
        this._containerWeight = item.weight;
      }
    } else {
      this.isTareCjousing = false;
      this.tareCount = 1
      this._containerWeight = item.weight;
    }
    this._selectedContainer = item;
    if (this.checkGrossWeight) {
      this._netWeight = this._grossWeight - this._containerWeight;
    }
  }

  /// Получение веса бруто с весов
  public getGrossWeight(): void {
    this.rbs.setDownloadScreen();
    this.api.getWeigth().pipe(
      takeUntil(this.destroy$),
      tap((res: IWeigth) => {
        this._grossWeight = res.data;
        this._netWeight = this._grossWeight - this._containerWeight;
      }),
      catchError((err: any) => {
        this.sms.systemErrorMessage = err.message || err.mes || err
        return EMPTY
      }),
      finalize(() => {
        this.rbs.finalScreen();
      })
    ).subscribe({
      next: () => {
        this.checkGrossWeight = true;
      }
    });
  }

  public checkDisabledButton(flagGrossWeight: boolean, weight: number): boolean {
    if (!flagGrossWeight) {
      return true;
    } else {
      return weight < 0 || weight === 0;
    }
  }

  /// Отбор план\факт для продукта с обработкой нескольких потоков
  private getProductPlan(): void {
    this.rbs.setDownloadScreen();
    const base64Data = this._waresPlan.photo;
    this.base64Image = this.sanitizer.bypassSecurityTrustResourceUrl(`data:image/jpeg;base64, ${base64Data}`);
    // Возвращаем поток, который будет вызван после получения плана
    this.api.getReleaseReflection(this._productPlan, this._waresid, new Date().toISOString()).pipe(
      takeUntil(this.destroy$),
      tap((res: IReleaseReflectionList) => {
        if (res.data.length !== 0) {
          this.UpdateReleaseTable(res);
          if (!this.dataService.flagUpdatePlan) this.dataService.flagUpdatePlan = true;
        }
      }),
      catchError(err => {
        this.sms.systemErrorMessage = err.mes || err.message || err
        return EMPTY
      }),
      finalize(() => this.rbs.finalScreen())
    ).subscribe()
  }

  // произвести продукт
  public produceProduct(inWorkshopID: string): void {
    if (this._selectedContainer === undefined || this._selectedContainer.id === '') {
      this.sms.systemErrorMessage = String("НЕ ВЫБРАНА ТАРА");
      return;
    }
    const postVar = {
      amount: this.roundTo(this._netWeight, 3),
      containerId: this._selectedContainer.id,
      userid: this.loginService.getHMSAuth().id,
      productionPlanId: this._productPlan,
      period: new Date().toISOString(),
      inWorkshop: inWorkshopID === undefined ? this._shop : inWorkshopID,
      outWorkshop: this._shop,
      ware: this._waresid,
    };
    this.rbs.setDownloadScreen();
    this.api.postReleaseReflection(postVar).pipe(
      takeUntil(this.destroy$),
      catchError(err => {
        this.sms.systemErrorMessage = err.mes || err.message || err
        return EMPTY
      }),
      finalize(() => this.rbs.finalScreen())
    ).subscribe(
      {
        next: (res: IReleaseReflectionList) => {
          if (!this.dataService.flagUpdatePlan) this.dataService.flagUpdatePlan = true;
          this.UpdateReleaseTable(res);
        },
      }
    )
  }

  public deleteReleaseReflection(item: string): void {
    this.rbs.setDownloadScreen();
    this.api.deleteReleaseReflection(item).pipe(
      takeUntil(this.destroy$),
      catchError(err => {
        this.sms.systemErrorMessage = err.mes || err.message || err
        return EMPTY
      }),
      finalize(() => this.rbs.finalScreen())
    ).subscribe(
      {
        next: (res: IReleaseReflectionList) => {
          this._releaseReflecionList = res.data
          if (this._releaseReflecionList.length === 0) {
            this.dataService.flagUpdatePlan = false
          }
        },
      }
    )
  }

  // Произвеcти и переместить продукт
  public produceReleaseProduct(): void {
    if (this._selectedContainer === undefined || this._selectedContainer.id === '') {
      this.sms.systemErrorMessage = String("НЕ ВЫБРАНА ТАРА");
      return;
    }
    this._showMainWindows = false;
    this.workshopReleaseOutWorkshopComponent.open(this.workshopWeight.outWorkshop);
  }

  public roundTo(value: number, digits: number): number {
    const factor = Math.pow(10, digits);
    return Math.round(value * factor) / factor;
  }

  public produceProductRemove(id: string): void {
    this.produceProduct(id);
    this._showMainWindows = true;
  }
  private UpdateReleaseTable(item: IReleaseReflectionList): void {
    this._releaseReflecionList = item.data;
  }

  minusTareWeigth() {
    this._containerWeight = parseFloat((this._containerWeight - (this._containerWeight / this.tareCount)).toFixed(2))
    this.tareCount -= 1
    if (this.tareCount <= 1) {
      this.isTareCjousing = false
    }
  }
}
