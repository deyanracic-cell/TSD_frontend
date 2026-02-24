import {Injectable} from "@angular/core";
import {RestService} from "../../shared/services/rest.service";
import {forkJoin, Observable} from "rxjs";
import {UrlModels} from "../../../models/urls.model";
import {map} from "rxjs/operators";
import {hmsResponseHandler} from "../../../helpers/hmsHandler";
import {
  DocumentReco,
  ListWares,
  WareReceipt,
  WaresReceipt,
  WaresDataList
} from "../interfaces/document.interface";
import {IdentifyWare} from "../interfaces/task.interface";

@Injectable({
  providedIn: 'root'
})
export class WaresListService {

  defaultValues: ListWares = {
    guidline: '',
    guidgoods: '',
    code: '',
    name: '',
    unit: '',
    barcode: '',
    quantity: 0,
    quantityfact: 0,
    quantitydefect: 0,
    quantityexpired: 0,
    quantitykgs: 0,
    quantitydefecttk: 0,
    productiondate: ''
  };

  private _listWaresRecalculation: Map<string, ListWares> = new Map();
  private _listShowWares: Map<string, ListWares> = new Map()
  private _listWaresReceipts: WareReceipt[] = []

  private _listWaresIdentify: Map<string, IdentifyWare> = new Map()

  constructor(
    private restService: RestService,
  ) { }

  get listShowWares(): Map<string, ListWares> { return this._listShowWares }

  get listWaresRecalculation():  Map<string, ListWares> { return this._listWaresRecalculation; }

  get listWaresReceipts(): WareReceipt[] { return this._listWaresReceipts; }
  set listWaresReceipts(value: WareReceipt[]) { this._listWaresReceipts = value; }

  get listIdentifyWares(): Map<string, IdentifyWare> { return this._listWaresIdentify }


  getListWares(guidDoc: string): Observable<ListWares[]> {
    return this.getRowDoc(guidDoc).pipe(
      map((res: DocumentReco) => res.data)
    );
  }

  saveIdentityWare(ans: Object) {
    const ware: IdentifyWare = {
      barcodetype: ans['barcodetype'],
      barcode: ans['barcode'],
      code: ans['data']['code'],
      name: ans['data']['code'],
      unit: {
        name: ans['data']['unit']['name'] ? ans['data']['unit']['name']: '',
        ratio: ans['data']['unit']['ratio'],
        main: ans['data']['unit']['main'] ? ans['data']['unit']['main']: ''
      },
    }

    if (!this._listWaresIdentify.get(ware.barcode)) {
      this._listWaresIdentify.set(ware.barcode, ware)
    }
  }

  clearListWares() {
    this._listShowWares.clear()
    this._listWaresRecalculation.clear()
    this._listWaresIdentify.clear()
  }

  getRowDoc(guid: string): Observable<DocumentReco> {
    return this.restService.get(UrlModels.apiRowDoc, {guid: guid})
      .pipe(map(hmsResponseHandler));
  }

  convertListWares(waresReceipts: WareReceipt): ListWares {
    return {
      ...this.defaultValues,
      guidgoods: waresReceipts.wareguid,
      code: waresReceipts.code,
      name: waresReceipts.warename,
      quantity: waresReceipts.quantity,
      quantityfact: waresReceipts.quantity,
      productiondate: this.convertDate(waresReceipts.dategoods)
    };
  }

  convertDate(date: string): string {
    if (date.length > 0) {
      let datePart = date.split('T')[0];
      const time = date.split('T')[1];
      const [year, month, day] = datePart.split('-')
      datePart = day + '.' + month + '.' + year
      return datePart + ' ' + time
    } else {
      return this.createDate()
    }
  }

  createDate(): string {
    const now = new Date();
    return `${now.getDate().toString().padStart(2, '0')}.` +
      `${(now.getMonth() + 1).toString().padStart(2, '0')}.` +
      `${now.getFullYear()} 0:00:00`;
  }

  // Обновляем отображаемый список номенклатуры
  updateListWares(waresList: ListWares[], updateData: ListWares[]): ListWares[] {
    const map = new Map<string, ListWares>(
      updateData.map<[string, ListWares]>(item => [item.code, item])
    );
    return waresList.map(item =>
      map.has(item.code) ? { ...item, ...map.get(item.code)! } : item
    );
  }

  clearQuantity(code: string): void {
    const item = this._listShowWares.get(code);
    if (!item) return;
    this._listShowWares.set(code, {
      ...item,
      quantityfact: item.quantity,
      quantitydefect: 0,
      quantityexpired: 0,
      quantitykgs: 0,
      quantitydefecttk: 0
    });
  }

  // Преобразовываем массив номенклатуры с формат new Map<string, listWares>
  formatingMapShowWares(listWares: ListWares[]) {
    if (listWares.length > 0) {
      this._listShowWares = listWares.reduce(
        (acc, it) => acc.set(it.code, it),
        new Map<string, ListWares>()
      );
    } else {
      this._listShowWares.clear()
    }
  }

  // Преобразовываем массив номенклатуры с формат new Map<string, listWares>
  formatingMapRecalculationWares(listWares: ListWares[]) {
    if (listWares.length > 0) {
      this._listWaresRecalculation = listWares.reduce(
        (acc, it) => acc.set(it.code, it),
        new Map<string, ListWares>()
      );
    } else {
      this._listWaresRecalculation.clear()
    }
  }

  updateShowList(updates: ListWares[]): void {
    if (updates.length > 0) {
      updates.forEach(u => {
        const old = this._listShowWares.get(u.code);
        if (old) {
          this._listShowWares.set(u.code, { ...old, ...u });
        }
      });
    }
  }

  private mergeDuplicate(list: WareReceipt[]): WareReceipt[] {
    const map = list.reduce((acc, ware) => {
      const existed = acc.get(ware.code);

      if (existed) {
        existed.quantity += ware.quantity;
      } else {
        acc.set(ware.code, { ...ware });
      }

      return acc;
    }, new Map<string, WareReceipt>());

    return Array.from(map.values());
  }

  fillListWares(listWaresReceipts: WareReceipt[], listWaresRecalculation: ListWares[]) {
    this.listWaresReceipts = this.mergeDuplicate(listWaresReceipts)
    this.formatingMapRecalculationWares(listWaresRecalculation)
    const coverListWares = this.listWaresReceipts.map((ware: WareReceipt) => this.convertListWares(ware));
    this.formatingMapShowWares(this.updateListWares(coverListWares, listWaresRecalculation))
  }

  getWaresList(
    guidRecalculation: string,
  ): Observable<WaresDataList> {
    // Параллельный запуск двух API:
    // getListWares - получения списка товара из документа 'Пересчета приемки';
    // getWaresReceipt - получения списка товара из документа 'Подтверждение заказа';
    return forkJoin({
      listWaresRecalculation: this.getListWares(guidRecalculation),
      listWaresReceipts: this.getWaresReceipt(guidRecalculation).pipe(
        map((res: WaresReceipt) =>
          res.data.reduce((acc, item) => {
            acc.push(...item.wares);
            return acc;
          }, [] as WareReceipt[])
        )
      ),
    })
  }

  getWaresReceipt(guidDoc: string): Observable<WaresReceipt> {
    return this.restService.get(UrlModels.apiWaresReceipt(guidDoc), {guid: guidDoc})
      .pipe(map(hmsResponseHandler));
  }
}
