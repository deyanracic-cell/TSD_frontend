import {Injectable} from '@angular/core';
import {
  IProduct,
  IProductPlan,
  IRequirements,
  IShop,
  WaresInAndOutWorkshop
} from "../interfaces/workshop-accounting-api.interface";
import {WorkshopAccountingApiService} from "./workshop-accounting-api.service";
import {RequestBlockScreenService} from "../../shared/services/request-block-screen.service";
import {Observable, throwError} from "rxjs";
import {catchError, finalize, map} from "rxjs/operators";

@Injectable()

export class WorkshopAccountingDataService {
  private productPlanID = ''
  private shopPlanID = ''
  private waresPlanId = ''
  private productPlanData: IProductPlan;
  private shopList: IShop[] = [];
  private updatePlan = false;
  private listWares: WaresInAndOutWorkshop[] = []

  constructor(
    private api: WorkshopAccountingApiService,
    private rbs: RequestBlockScreenService,
  ) {}

  get flagUpdatePlan(): boolean {
    return this.updatePlan;
  }

  set flagUpdatePlan(value: boolean) {
    this.updatePlan = value;
  }

  get shop_List(): IShop[] {
    return this.shopList;
  }

  set shop_List(value: IShop[]) {
    this.shopList = value;
  }

  get planID(): string {
    return this.productPlanID;
  }

  set planID(value: string) {
    this.productPlanID = value;
  }

  get shopID(): string {
    return this.shopPlanID;
  }

  set shopID(value: string) {
    this.shopPlanID = value;
  }

  get waresID(): string {
    return this.waresPlanId;
  }

  set waresID(value: string) {
    this.waresPlanId = value;
  }

  get productPlan() {
    return this.productPlanData;
  }

  get listWaresWithWorkshop() {
    return this.listWares;
  }

  public getPlan(productPlanId: string): Observable<IProduct['data']> {
    this.rbs.setDownloadScreen();
    return this.api.getProductPlan(productPlanId).pipe(
      map((res: IProduct) => {
        this.productPlanData = res.data;
        this.listWares = this.createListWares(res.data)
        return this.productPlanData
      }),
      catchError(err => {
        return throwError(() => err)
      }),
      finalize(() => {
        this.rbs.finalScreen();
      })
    )
  }

  createListWares(data: IProductPlan): WaresInAndOutWorkshop[] {
    const resultMap = new Map<string, WaresInAndOutWorkshop>();

    // Группировка wares по code
    for (const ware of data.wares) {
      let item = resultMap.get(ware.code);
      if (!item) {
        item = {
          guid: ware.guid,
          code: ware.code,
          name: ware.name,
          inWorkshop: [],
          outWorkshop: []
        };
        resultMap.set(ware.code, item);
      }

      item.inWorkshop.push({
        plan: ware.plan,
        id: ware.workshop.id,
        name: ware.workshop.name
      });
    }

    // Добавляем requirements к уже существующим элементам по коду
    data.requirements.forEach((req: IRequirements) => {
      const item = resultMap.get(req.code);
      if (item) {
        item.outWorkshop.push({
          plan: req.plan,
          id: req.workshop.id,
          name: req.workshop.name
        });
      }
    });

    return Array.from(resultMap.values());
  }
}
