import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {MatDialog} from '@angular/material';
import {SelectionModel} from '@angular/cdk/collections';
import {IWare, PriceTagTemplate} from '../../models/ware';
import {PrintPriceTagService} from '../../services/print-price-tag.service';
import {PrintPriceTagStoreService} from '../../stores/print-price-tag-store.service';
import {ConfirmDeleteWaresComponent} from './confirm-delete-wares/confirm-delete-wares.component';
import {filter, finalize, map, pluck, switchMap, tap} from 'rxjs/operators';
import {SystemMessageService} from '../../../shared/services/system-message.service';
import {BarcodeService} from '../../../shared/services/barcode.service';
import {AttachTemplatesComponent} from './attach-templates/attach-templates.component';
import {NumericInputModalComponent} from '../common/numeric-input-modal/numeric-input-modal.component';
import {ITemplate, ITemplateGroup} from '../../models/template';
import {RequestBlockScreenComponent} from "../../../shared/components/request-block-screen/request-block-screen.component";
import { PrinterModalComponent } from 'app/modules/shared/components/printer-modal/printer-modal.component';
import { IPrinter } from '../../models/printer';


@Component({
  selector: 'app-print-price-tag-task',
  templateUrl: './print-price-tag-task.component.html',
  styleUrls: ['./print-price-tag-task.component.scss']
})
export class PrintPriceTagTaskComponent implements OnInit, OnDestroy {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  selection = new SelectionModel<IWare>(true, []);
  autoFormatMode = false;
  scannedWare: IWare;
  pastScannedWare: IWare;
  templatesForSend = [];
  templates: ITemplateGroup[] = [];
  divisionsTemplates = [];
  printerDialogOpen = false;

  constructor(private service: PrintPriceTagService,
              public store: PrintPriceTagStoreService,
              private dialog: MatDialog,
              private sms: SystemMessageService,
              private barcodeService: BarcodeService) {
  }

  ngOnInit() {

    this.rbs.setDownloadScreen();
    this.service.GetUserTemplates(this.store.getUserId())
      .pipe(
        tap(res => res.wares.forEach(ware => this.store.addWare(ware))),
        switchMap(() => {
          return this.store.updateWares(this.store.getWares());
        })
      )
      .subscribe(
        () => this.rbs.finalScreen(),
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.message || error.mes;
        })

    this.setPrinter(this.store.userSelectedPrinter);
  }

  wareErrorMassage(res) {
    if (res.barcodetype === 'WARES') {
      return true;
    }
    this.rbs.finalScreen();
    throw new Error('Отсканирован неверный тип штрихкода');
  }

  setScannedWare(res) {
    this.scannedWare = this.store.getWares().find((ware) => ware.code === res.data.code);
  }

  formTemplatesForSend(templates) {

    return templates.map((template) => {
      const temp = this.templates.find((t) => t.guid === template.guid)

      let quantity = 1
      if (template.quantity) {
        quantity = Number(template.quantity) + 1
      }
      if (!temp) {
        quantity = Number(template.quantity)
      }
      return {
        template: template.guid, quantity: quantity
      }
    })
  }

  checkForSameTemplates(temp1, temp2) {
    let result = false
    temp1.forEach(tem1Element => {
      result = temp2.some((tem2Element) => {
        return tem1Element.name === tem2Element.name

      })
    });
    return result
  }

  changeToggle() {
    this.templates = []
  }

  setAutoTemplatesForSend(value = 1) {
    this.templatesForSend = [{
      template: "00000000-0000-0000-0000-000000000000",
      quantity: value
    }]
  }

  /**
   * Обновляет и дополняет старый список шаблонов данными из нового списка.
   * @param newTemplates список новых шаблонов.
   * @param oldTemplates список старых шаблонов.
   * @returns список шаблонов после объединения/обновления.
   */
  private joinNewTemplatesInOldTemplates(newTemplates, oldTemplates) {
    const tplMap = new Map<string, number>();
    oldTemplates.reduce((acc, tpl) => tplMap.set(tpl.template, tpl.quantity), tplMap);
    newTemplates.reduce((acc, tpl) => tplMap.set(tpl.template, tpl.quantity), tplMap);

    return Array.from(tplMap).map(([template, quantity]) => ({template, quantity}));
  }

  selectTemplate(res) {

    /** ToDo: Разобрать и переписать, большая побочная сложность **/

    if (!this.scannedWare) {
      if (this.autoFormatMode) {
        this.setAutoTemplatesForSend()
      }
      if (this.templates.length > 0) {
        this.templatesForSend = this.formTemplatesForSend(this.templates)
      }
      return true;
    } else {
      if (this.scannedWare.templates.length !== 0) {
        const templateQuantity = this.scannedWare.templates[0] ? Number(this.scannedWare.templates[0].quantity) + 1 : 1
        if (this.autoFormatMode) {
          this.sms.systemSuccessMessage = `По позиции ${res.data.code} увеличено количество ценников для печати. Итого: ${templateQuantity}`
          this.setAutoTemplatesForSend(templateQuantity)
          return true
        }

        const scannedTemplatesForSend = this.formTemplatesForSend(this.templates)
        this.templatesForSend = this.joinNewTemplatesInOldTemplates(
          this.formTemplatesForSend(this.scannedWare.templates),
          scannedTemplatesForSend)

        const sumQuantity = this.templatesForSend.reduce((sum, item) => sum + item.quantity, 0)
        this.sms.systemSuccessMessage = `По позиции ${res.data.code} увеличено количество ценников для печати. Итого: ${sumQuantity}`
        return true
      }

      this.setAutoTemplatesForSend()
      return true;

    }
  }


  errorMessage(error) {
    this.rbs.finalScreen();
    this.sms.systemErrorMessage = error.message || error.mes || error;
  }


  setWaresInStore() {
    return this.service.GetUserTemplates(this.store.getUserId()).pipe(
      tap((res) => {
        this.store.setWares(res.wares)
      }), switchMap(() => {
        return this.store.updateWares(this.store.getWares());
      })
    )
  }

  moveElementToBeginning(value) {
    /** Метод для перемещения выбранного элемента в начало списка товаров **/

    /* Можно сделать проще, но так обеспечивается стабильность других элементов */
    let wares = this.store.getWares()
    const ware = wares.find((w) => w.code === value)
    wares = wares.filter((w) => w.code !== ware.code)
    wares.unshift(ware)
    this.store.setWares(wares)
  }

  changeOn(event: { value: string }): void {
    this.rbs.setDownloadScreen();

    let scannedWareCode = ''
    this.barcodeService.identifyBarcode(event.value)
      .pipe(
        filter((res) => this.generalErrorMassage(res)),
        tap(res => scannedWareCode = res.data.code),
        filter(res => this.wareErrorMassage(res)),
        tap((res) => this.setScannedWare(res)),
        filter(res => this.selectTemplate(res)),
        switchMap(res => this.sendTemplates(res)),
        switchMap(() => this.setWaresInStore()),
        tap(() => this.moveElementToBeginning(scannedWareCode)),
      )
      .subscribe(
        () => {
          this.rbs.finalScreen();
          this.clearTemplatesAndScannedWare();
          this.sendTaskToPrintIfFlowModePrinterSelected();
        },
        error => this.errorMessage(error)
      );
  }


  onScan(value) {
    this.changeOn({value})
  }

  /** Whether the number of selected elements matches the total number of rows. */
  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.store.getWares().length;
    return numSelected === numRows;
  }

  isAllWaresHaveFormat() {
    return this.store.getWares().some(ware => ware.templates && !!!ware.templates.length)
  }

  sendTaskToPrintIfFlowModePrinterSelected() {
    if (!this.store.isFlowModePrinterSelected) {
      return;
    }

    this.sendTaskToPrint();
  }


  sendTaskToPrint(): void {
    if (this.isAllWaresHaveFormat()) {
      this.sms.systemErrorMessage = 'Не у всех позиций проставлен формат ценника';
    } else {
      this.rbs.setDownloadScreen();
      this.service.createTask(this.store.getUserId(), this.store.userSelectedPrinter)
        .pipe(
          filter(res => {
            if (res.error) {
              this.sms.systemErrorMessage = res.mes;
              return false;
            }
            return true;
          }),
          finalize(() => this.rbs.finalScreen())
        )
        .subscribe(res => {
          this.sms.systemSuccessMessage = res.mes;
          this.store.clearWares();
        });
    }
  }

  setSelectedTemplates(res) {
    if (res) {
      this.templates = this.divisionsTemplates.map((item) => {
        return item.rows.map((tem) => {
          return tem
        })
      }).reduce((acc, val) => acc.concat(val), []).filter((tem) => res.some((item) => item.guid === tem.guid))
    }
  }

  selectDefaultTemplate() {
    this.rbs.setDownloadScreen();
    this.service.GetTemplates(this.store.userSelectedPrinter).pipe(
      tap((res) => this.divisionsTemplates = res.templates),
      switchMap((res) => this.openTemplatesModal(res, false))
    ).subscribe((res) => {
      this.setSelectedTemplates(res);
      this.rbs.finalScreen();
      this.selection.clear();
    }, err => {
      this.rbs.finalScreen();
      this.sms.systemErrorMessage = err.mes || err.message || err;
    })
  }

  openTemplatesModal(resTemplates, isViewCount: boolean) {
    this.rbs.finalScreen();
    const dialogRef = this.dialog.open(AttachTemplatesComponent, {
      minWidth: '100vw',
      data: {"templates": resTemplates.templates, "isViewCount": isViewCount},
      panelClass: 'custom-dialog-container'
    });

    return dialogRef.afterClosed()
  }

  openTemplatesAndAttachTemplates() {
    this.rbs.setDownloadScreen();
    this.service.GetTemplates()
      .pipe(
        switchMap((res) => this.openTemplatesModal(res, true)),
        filter((res: string[]) => !!res),
        tap(() => this.rbs.setDownloadScreen()),
        tap((res) => console.log(res)),
        switchMap((res) => this.AttachUserTemplates(res)),
        filter(res => {
          if (res.error) {
            this.sms.systemErrorMessage = res.mes;
            return false
          }
          return true;
        }),
        switchMap(res => {
          return this.store.updateWares(res.wares);
        })
      )
      .subscribe(
        () => {
          this.rbs.finalScreen();
          this.selection.clear();
        },
        err => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = err.mes || err.message || err;
        }
      );
  }


  waresWithTemplates(wares: IWare[], templates?: { template: string, quantity: number }[]): { barcode: string, template?: string, quantity: number }[] {
    const result: { barcode: string, template?: string, quantity: number }[] = [];

    const baseQuantity = 1;

    wares.forEach(ware => {
      if (templates && templates.length) {
        templates.forEach(template => {

          const quantity = template.quantity ? template.quantity : 1;

          result.push({barcode: ware.code, template: template.template, quantity: quantity});
        })
      } else {

        result.push({barcode: ware.code, quantity: baseQuantity})
      }
    });
    return result
  }

  back() {
    window.history.back();
  }

  ngOnDestroy(): void {
    this.store.clearWares();
  }

  combineWareAndTemplates(wares: IWare[], template: ITemplate) {
    return wares.map((ware) => {
      if (ware.templates.some((temp) => temp.guid === template.guid))
        return {barcode: ware.code, template: template.guid, quantity: template.quantity}
    })
  }


  /**
   * Извлекает список шаблонов из списка товаров.
   * @param wares список товаров для извлечения шаблонов
   * @returns список шаблонов в формате метода обновления шаблонов ручной печати.
   */
  getTemplatesFromWares(wares: IWare[]): PriceTagTemplate[] {
    return wares.reduce(
      (acc, item) => acc.concat(
        item.templates.map(tpl => ({ barcode: item.code, template: tpl.guid, quantity: tpl.quantity })
        )),
      [])
  }

  /**
   * Формирует из входящего списка шаблонов новый список, без дублей. Дублем считается повторение шаблона для одного и того же товара.
   * @param templates список шаблонов для удаления дублей
   * @returns список шаблонов без дублей.
   */
  uniqPriceTagTemplates(templates: PriceTagTemplate[]): PriceTagTemplate[] {
    const eqTemplate = (tpl1, tpl2) => (tpl1.template === tpl2.template && tpl1.barcode === tpl2.barcode)
    return templates.reduce( (acc, tpl) => {
      if (!acc.some((item) => eqTemplate(tpl, item))) {
        acc.push(tpl)
      }
      return acc
    }, [])
  }


  setQuantityForSelectedWares(template: ITemplate, res: number) {
    this.selection.selected.forEach((ware) => {
      ware.templates.forEach((tem) => {
        if (tem.guid === template.guid) {
          tem.quantity = res
        }
      })
    })
  }

  openNumericInput(ware: IWare, template: ITemplate) {
    const dialogRef = this.dialog.open(NumericInputModalComponent, {
      data: {
        defaultValue: this.selection.selected.find((w) => w.code === ware.code) ?
          this.selection.selected.length : this.selection.selected.length + 1,
        format: template.name
      },
      minWidth: '100vw',
    });

    dialogRef.afterClosed()
      .pipe(
        filter(res => !!res),
        tap(() => this.rbs.setDownloadScreen()),
        map((res) => ({ware: ware, template: template, quantity: Number(res)})),
        switchMap((res) => {
          let waresTemplates = this.getTemplatesFromWares([ware, ...this.selection.selected])
          waresTemplates = this.uniqPriceTagTemplates(waresTemplates)

          waresTemplates.forEach((item) => {
            if (item.template === res.template.guid) {
              item.quantity = res.quantity
            }
          })

          return this.service.AttachUserTemplates({
            userid: this.store.getUserId(),
            wares: waresTemplates
          })
        }),
        switchMap((res) => this.store.updateWares(res.wares))
      )
      .subscribe(
        () => this.rbs.finalScreen(),
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error.message || error.mes || error;
        })
  }

  generalErrorMassage(res) {
    if (res.error) {
      this.rbs.finalScreen();
      this.sms.systemErrorMessage = res.mes;
      return false;
    }
    return true
  }

  sendTemplates(res) {
    return this.service.AttachUserTemplates({
      userid: this.store.getUserId(),
      wares: this.waresWithTemplates([res.data], this.templatesForSend)
    })
  }

  clearTemplatesAndScannedWare() {
    this.pastScannedWare = this.scannedWare
    this.templatesForSend = null
  }


  markSettedFormat(ware: IWare): string {
    return ware.templates && ware.templates.length ? 'bg-success' : '';
  }

  deleteWares() {
    if (this.selection.selected.length) {
      const dialogRef = this.dialog.open(ConfirmDeleteWaresComponent, {
        data: this.selection.selected
      });

      dialogRef.afterClosed()
        .pipe(
          filter(ans => !!ans),
          tap(() => this.rbs.setDownloadScreen()),
          switchMap(() => this.service.DetachUserTamplates({
            userid: this.store.getUserId(),
            wares: this.selection.selected.map(ware => ware.code)
          })),
        )
        .subscribe(
          res => {
            this.store.deleteWares(this.selection.selected);
            this.clearTemplatesAndScannedWare();
            this.selection.clear();
            this.rbs.finalScreen();
            this.sms.systemSuccessMessage = res.mes;
          },
          err => this.sms.systemErrorMessage = err.mes || err.message || err
        )

    } else {
      this.sms.systemErrorMessage = 'Не выбрано ни одной позиции';
    }
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  masterToggle() {
    this.isAllSelected() ?
      this.selection.clear() :
      this.store.getWares().forEach(row => this.selection.select(row));
  }

  AttachUserTemplates(res) {

    return this.service.AttachUserTemplates({
      userid: this.store.getUserId(),
      wares: this.waresWithTemplates(this.selection.selected, res.reduce(
        (acc, template) => [...acc, {template: template.guid, quantity: template.count}], []))
    })
  }

  selectPrinter() {
    this.rbs.setDownloadScreen();
    this.service.GetPrinters()
      .pipe(
        tap(() => this.rbs.finalScreen()),
        switchMap(res => {
          this.printerDialogOpen = true;
          const dialogPrint = this.dialog.open(PrinterModalComponent, {
            minWidth: '50vw',
            data: res.printers
          });
          return dialogPrint.afterClosed();
        }),
        filter(res => !!res),
        tap(() => this.templates = []),
        finalize(() => this.rbs.finalScreen()),
        finalize(() => this.printerDialogOpen = false)
      )
      .subscribe(
        res =>  this.setPrinter(res),
        error => this.showError(error)
      );
  }

  resetPrinter() {
    this.store.userSelectedPrinter = null;
    this.templates = [];
  }

  private setPrinter(printer: IPrinter) {
    this.store.userSelectedPrinter = printer;
    if (this.store.userSelectedPrinter) {
      this.autoFormatMode = true;
    }
  }


  private showError(error: any) {
    this.sms.systemErrorMessage = error || error.message || error.mes;
  }
}
