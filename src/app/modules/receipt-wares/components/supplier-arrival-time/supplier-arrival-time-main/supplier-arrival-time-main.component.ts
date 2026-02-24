import {Component, OnInit, ViewChild} from '@angular/core';
import {
  RequestBlockScreenComponent
} from "../../../../shared/components/request-block-screen/request-block-screen.component";
import {CommonReceiptService} from "../../../services/common.service";
import {ISupplier} from "../../../models/suppliers-models";
import {ActivatedRoute, Router} from "@angular/router";
import {MatDialog} from "@angular/material/dialog";
import {SystemMessageService} from "../../../../shared/services/system-message.service";
import {ApiSuppliersService} from "../../../services/suppliers.service";
import {SuppliersStoreService} from "../../../store/suppliers-store.service";
import {filter, switchMap, tap} from "rxjs/operators";
import {
  CompleteModalComponent
} from "../complete-modal/complete-modal.component";

@Component({
  selector: 'app-supplier-arrival-time-main',
  templateUrl: './supplier-arrival-time-main.component.html',
  styleUrls: ['./supplier-arrival-time-main.component.css']
})
export class SupplierArrivalTimeMainComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;
  private selectedSupplier: ISupplier;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private sms: SystemMessageService,
    private apiService: ApiSuppliersService,
    public suppliersStore: SuppliersStoreService,
    public commonServices: CommonReceiptService
  ) {
  }

  ngOnInit() {
    this.suppliersStore.foundSuppliers = []
  }

  isReturnGeneralError(res) {
    if (res.error) {
      throw new Error(res.mes);
    }
    return true
  }

  flowError(error) {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }

  showSuccessMessage() {
    this.sms.systemSuccessMessage = "Время успешно зафиксировано";
  }

  redirect(path: string) {
    this.router.navigate([path], {relativeTo: this.route.parent});
  }

  getSuppliersByOrderNumber(orderNumber: string) {
    /** Получить поставщиков номеру заказа */

    return this.apiService.findOrderByNumber(orderNumber).pipe(
      filter((res) => this.isReturnGeneralError(res)),
      tap((res) => this.suppliersStore.foundSuppliers = [res.data.partner])
    )
  }

  getSuppliers(name: string) {
    /** Получить поставщиков по имени */

    return this.apiService.findSuppliersByValue(name).pipe(
      filter((res) => this.isReturnGeneralError(res)),
      tap((res) => this.suppliersStore.foundSuppliers = res.data.suppliers)
    )
  }


  selectTheFlowOfReceivingSuppliers(value: string) {
    /** Выбрать способ получения поставщиков */

    this.rbs.setDownloadScreen();
    const regex = new RegExp('\\w+\\d{5,10}');

    if (value.length === 11 && regex.test(value)) {
      return this.getSuppliersByOrderNumber(value)
    } else {
      return this.getSuppliers(value)
    }
  }

  processTheEnteredValue(event) {

    if (event.value.length >= 3) {
      // @ts-ignore
      this.selectTheFlowOfReceivingSuppliers(event.value).subscribe(() => {
        this.rbs.finalScreen();
      }, (err) => this.flowError(err))
    }

  }


  scanOrderNumber(event) {
    /** Сканировать номер заказа */

    this.rbs.setDownloadScreen();
    this.getSuppliersByOrderNumber(event.value).subscribe(() => {
      this.rbs.finalScreen();
    }, (err) => this.flowError(err))
  }

  addSupplier() {
    /** Фиксировать время поставщика */

    this.rbs.setDownloadScreen();
    return this.apiService.fixArrivalTime(this.selectedSupplier).pipe(
      filter((res) => this.isReturnGeneralError(res))
    )
  }

  onScan(value) {
    this.scanOrderNumber({value});
  }

  openDialogToForm() {
    const dialogRef = this.dialog.open(CompleteModalComponent, {data: this.selectedSupplier})
    return dialogRef.afterClosed()
  }

  selectSupplier(supplier) {
    /** Выбор поставщика */

    this.selectedSupplier = supplier
    this.selectedSupplier.arrivalDate = new Date();
    this.openDialogToForm().pipe(
      filter((result) => !!result),
      switchMap(() => this.addSupplier())
    ).subscribe(() => {
      this.suppliersStore.foundSuppliers = []
      this.showSuccessMessage()
      this.rbs.finalScreen();
      this.commonServices.redirect('menu-receipt', this.route)
    }, (err) => this.flowError(err))
  }
}
