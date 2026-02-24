import {Component, OnDestroy, OnInit} from "@angular/core";
import {WorkshopAccountingApiService} from "../../services/workshop-accounting-api.service";
import {catchError, finalize, switchMap, takeUntil, tap} from "rxjs/operators";
import {RequestBlockScreenService} from "../../../shared/services/request-block-screen.service";
import {ActivatedRoute, Router} from "@angular/router";
import {
  IErpRequest,
  IErpResponce,
  IProductPlan,
  IWares,
} from "../../interfaces/workshop-accounting-api.interface";
import {SystemMessageService} from "app/modules/shared/services/system-message.service";
import {WorkshopAccountingDataService} from "../../services/workshop-accounting-data.service";
import {of, Subject} from "rxjs";
import {NavigatorService} from "../../services/navigate.service";
import {forkJoin} from "rxjs/observable/forkJoin";
import {UrlModels} from "../../../../models/urls.model";

@Component({
  selector: "app-shopaccounting",
  templateUrl: "./workshop-selectproduct.component.html",
  styleUrls: ["./workshop-selectproduct.component.css"],
})
export class WorkshopSelectProductComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  _productList: IWares[] = [];

  constructor(
    private api: WorkshopAccountingApiService,
    private router: Router,
    private route: ActivatedRoute,
    private rbs: RequestBlockScreenService,
    private sms: SystemMessageService,
    private dataService: WorkshopAccountingDataService,
    public navigateService: NavigatorService
  ) {}

  ngOnInit() {
    this.route.queryParams.pipe(
      takeUntil(this.destroy$),
      tap(param => {
        if (!this.dataService.planID && !this.dataService.shopID) {
          this.dataService.shopID = param.shopID;
          this.dataService.planID = param.planID;
        }
      }),
      switchMap(param => {
        if (!this.dataService.flagUpdatePlan) {
          if (this.dataService.productPlan && this.dataService.productPlan.id === this.dataService.planID) {
            return of(this.dataService.productPlan);
          } else {
            return this.dataService.getPlan(this.dataService.planID);
          }
        } else {
          this.dataService.flagUpdatePlan = false
          return this.dataService.getPlan(this.dataService.planID);
        }
      })
    ).subscribe({
      next: (data: IProductPlan) => {
        if (data.wares) {
          this._productList = data.wares.filter((ware: IWares) => ware.workshop.id === this.dataService.shopID)
          this._productList = this._productList.sort((ware1: IWares, ware2: IWares) => ware1.name.localeCompare(ware2.name))
          this.getRemaining(this.dataService.shopID, this._productList);
        } else {
          this.sms.systemErrorMessage = "Пришли ошибочные данные повторите попытку"
          this.router.navigate(["../"], {
            relativeTo: this.route,
          });
        }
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

  onSelectProduct(code: string): void {
    this.dataService.waresID = code;
    this.router.navigate(["../releaseProduct"], {
      queryParams: {
        planID: this.dataService.planID,
        shopID: this.dataService.shopID,
        wareID: this.dataService.waresID
      },
      relativeTo: this.route,
    });
  }

  private getRemaining(shop: string, productList: IWares[]): any {

    const maxUrlLength = 1600;
    const baseURL = '/' + UrlModels.GetRemainingFromErp + '?id_p=' + encodeURIComponent(  '"' + shop + '"') + '&id_n=';

    const guids = productList.map(p => p.guid);
    const chunks: string[][] = [];
    let currentChunk: string[] = [];

    let currentLength = baseURL.length;

    for (const guid of guids) {
      const encoded = encodeURIComponent(  '"' + guid + '"');
      if (currentLength + encoded.length + (currentChunk.length > 0 ? 1 : 0) > maxUrlLength) {
        chunks.push(currentChunk);
        currentChunk = [];
        currentLength = baseURL.length;
      }
      currentChunk.push(guid);
      currentLength += encoded.length + (currentChunk.length > 1 ? 1 : 0); // +1 for comma
    }

    if (currentChunk.length > 0) {
      chunks.push(currentChunk);
    }

    const requests = chunks.map(chunk => {
      const waresArray = chunk.map(g => g).join('","');
      const req: IErpRequest = {
        id_n: String('["' + waresArray + '"]'),
        id_p: shop,
      };
      return this.api.getErpRemaining(req).pipe(catchError(err => {
        console.error('Ошибка в одном из части запроса к ERP:', err);
        return of([]); // возвращаем пустой массив, чтобы не ломать всё
      }));
    });

    forkJoin(requests).pipe(
      takeUntil(this.destroy$),
      finalize(() => this.rbs.finalScreen())
    ).subscribe((results: IErpResponce[][]) => {
      const merged: IErpResponce[] = results.reduce((acc, curr) => acc.concat(curr), []);
      this.mergeProductList(merged);
    });
  }

  private mergeProductList(responceErp: IErpResponce[]): void {
    this._productList.forEach((productItem: IWares) => {
      responceErp.forEach((erpItem: IErpResponce) => {
        if (productItem.guid === erpItem.id) {
          productItem.remaining = erpItem.rest;
        }
      });
    });
  }
}
