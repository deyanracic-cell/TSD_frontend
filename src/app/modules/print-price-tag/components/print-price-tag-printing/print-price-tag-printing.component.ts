import {Component, OnInit, ViewChild} from '@angular/core';
import {PrintPriceTagStoreService} from '../../stores/print-price-tag-store.service';
import {ActivatedRoute, Router} from '@angular/router';
import {PrintPriceTagService} from '../../services/print-price-tag.service';
import {MatDialog} from '@angular/material';
import {PrinterModalComponent} from '../../../shared/components/printer-modal/printer-modal.component';
import {catchError, filter, finalize, switchMap, tap} from 'rxjs/operators';
import {IPrinter} from '../../models/printer';
import {SystemMessageService} from '../../../shared/services/system-message.service';
import {ReprintConfirmModalComponent} from './reprint-confirm-modal/reprint-confirm-modal.component';
import {EMPTY, Observable, of} from 'rxjs';
import {RequestBlockScreenComponent} from "../../../shared/components/request-block-screen/request-block-screen.component";
import {ReprintTypes} from "../../models/print";

@Component({
  selector: 'app-print-price-tag-printing',
  templateUrl: './print-price-tag-printing.component.html',
  styleUrls: ['./print-price-tag-printing.component.scss']
})
export class PrintPriceTagPrintingComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  selectedTemplate: {
    printed?: boolean;
    template: string;
    name: string;
  } = null;

  constructor(
    public store: PrintPriceTagStoreService,
    private service: PrintPriceTagService,
    private router: Router,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private sms: SystemMessageService,
    private printPriceTagApiService: PrintPriceTagService,
  ) {}

  ngOnInit() {
    if (this.store.PrintingInfo.positions < 1) {
      this.router.navigate(['wares'], { relativeTo: this.route.parent });
    }

    if (this.store.PrintingInfo.templates.length === 1) {
      this.selectedTemplate = this.store.PrintingInfo.templates[0];
    }
  }

  selectTemplate(template) {
    this.selectedTemplate = template;
  }

  markTemplate(template: {
    printed?: boolean;
    template: string;
    name: string;
  }): string {
    if (this.selectedTemplate && template.template === this.selectedTemplate.template) {
      return 'bg-warning';
    }

    if (template.printed) {
      return 'bg-success';
    }

    return 'bg-secondary';
  }

  onScan(value) {
    this.changeOn({ value });
  }

  changeOn(scanned: { value: string }): void {
    if (this.store.futuretasks) {
      this.changeOnNewLogic(scanned);
    } else {
      this.changeOnOldLogic(scanned);
    }
  }

  private changeOnOldLogic(scanned: { value: string }) {
    const template = this.store.PrintingInfo.templates.find(
      t => this.selectedTemplate && t.template === this.selectedTemplate.template);

    if (!template) {
      this.sms.systemErrorMessage = 'Сначала выберите печатаемый формат';
      return;
    }

    this.rbs.setDownloadScreen();
    this.service.GetPrinters().pipe(
      filter(res => {
        const result = res.printers.find(p => p.guid === scanned.value);
        if (result) {
          this.store.PrintingInfo.printer = result;
          return true;
        }
        this.rbs.finalScreen();
        this.sms.systemErrorMessage = 'Отсканирован неверный тип штрихкода или этот принтер не подключен';
        return false;
      }),
      switchMap(() => this.service.checkPrinter(template.template, this.store.PrintingInfo.printer.guid)),
      switchMap((res) => {
        if (!res.capabilityPrinting) {
          this.sms.systemErrorMessage =
            'Данный формат ценника нельзя печатать на принтере. ' +
            'Выберите другое устройство или обратитесь к системному администратору.';
          return of(res);
        }
        return this.service.Print({
          userid: this.store.getUserId(),
          type: 'pricetagprint',
          printerGuid: this.store.PrintingInfo.printer.guid,
          splitter: this.store.PrintingInfo.splitter,
          template: template.template,
          tasks: this.store.PrintingInfo.tasksByTemplate[template.template]
        }, this.store.futuretasks).pipe(
          switchMap(res => {
            if (res.errorCode === 3) {
              this.rbs.finalScreen();
              const dialogReprint = this.dialog.open(ReprintConfirmModalComponent, {
                data: res.mes
              });
              return dialogReprint.afterClosed().pipe(
                switchMap((printAll: boolean) => {
                    this.rbs.setDownloadScreen();
                    return this.service.Print({
                      userid: this.store.getUserId(),
                      type: 'pricetagprint',
                      reprint: printAll ? ReprintTypes.printAll : ReprintTypes.skipPrinted,
                      splitter: this.store.PrintingInfo.splitter,
                      printerGuid: this.store.PrintingInfo.printer.guid,
                      template: template.template,
                      tasks: this.store.PrintingInfo.tasksByTemplate[template.template]
                    }, this.store.futuretasks);
                  }
                )
              )
            }
            return of(res);
          })
        );
      })
    ).subscribe(
      res => {
        this.rbs.finalScreen();
        if (res.capabilityPrinting === false) return;

        template.printed = true;
        this.selectedTemplate = null;
        if (res.error) {
          this.sms.systemErrorMessage = res.mes;
        } else {
          this.sms.systemSuccessMessage = res.mes;
        }
      },
      error => {
        this.rbs.finalScreen();
        if (error.mes) {
          this.sms.systemErrorMessage = error.mes;
        }
      }
    );
  }

  private changeOnNewLogic(scanned: { value: string }) {
    this.rbs.setDownloadScreen();
    this.service.GetPrinters().pipe(
      filter(res => {
        const result = res.printers.find(p => p.guid === scanned.value);
        if (result) {
          this.store.PrintingInfo.printer = result;
          return true;
        }
        this.rbs.finalScreen();
        this.sms.systemErrorMessage = 'Отсканирован неверный тип штрихкода или этот принтер не подключен';
        return false;
      }),
      switchMap(() => this.print()),
      finalize(() => this.rbs.finalScreen())
    ).subscribe();
  }

  print() {
    if (this.store.futuretasks) {
      return this.printNewLogic();
    } else {
      return this.printOldLogic();
    }
  }

  private printOldLogic(): Observable<any> {
    // 1. Находим нужный шаблон
    const template = this.store.PrintingInfo.templates.find(
      t => this.selectedTemplate && t.template === this.selectedTemplate.template
    );

    if (!template) {
      this.sms.systemErrorMessage = 'Сначала выберите печатаемый формат';
      return EMPTY;
    }

    // 2. Если принтер не выбран - сначала выбираем его
    return this._selectPrinter().pipe(
      // 3. После выбора принтера выполняем печать
      switchMap(selectedPrinter => {
        if (!selectedPrinter) {
          // Пользователь отменил выбор принтера
          return EMPTY;
        }
        return this._executePrint(template);
      })
    );
  }

  private _executePrint(template: any): Observable<any> {

    return this.service.Print({
      userid: this.store.getUserId(),
      type: 'pricetagprint',
      printerGuid: this.store.userSelectedPrinter.guid,
      splitter: this.store.PrintingInfo.splitter,
      template: template.template,
      tasks: this.store.PrintingInfo.tasksByTemplate[template.template]
    }, this.store.futuretasks).pipe(
      tap(() => this.rbs.finalScreen()),
      switchMap(res => {
        if (res.errorCode === 3) {
          // Обработка случая когда нужен репринт
          this.rbs.finalScreen();
          const dialogReprint = this.dialog.open(ReprintConfirmModalComponent);

          return dialogReprint.afterClosed().pipe(
            switchMap((printAll: boolean) => {
              this.rbs.setDownloadScreen();
              return this.service.Print({
                userid: this.store.getUserId(),
                type: 'pricetagprint',
                reprint: printAll ? ReprintTypes.printAll : ReprintTypes.skipPrinted,
                splitter: this.store.PrintingInfo.splitter,
                printerGuid: this.store.userSelectedPrinter.guid,
                template: template.template,
                tasks: this.store.PrintingInfo.tasksByTemplate[template.template]
              }, this.store.futuretasks);
            })
          );
        }
        return of(res);
      }),
      catchError(error => {
        this.rbs.finalScreen();
        this.sms.systemErrorMessage = error.message;
        return EMPTY;
      }),
      finalize(() => {
        this.rbs.finalScreen(); // Вызовется в любом случае
      })
    );
  }

  private _selectPrinter(): Observable<any> {
    this.rbs.setDownloadScreen();

    return this.printPriceTagApiService.GetPrinters().pipe(
      switchMap(res => {
        this.rbs.finalScreen();
        const dialogPrint = this.dialog.open(PrinterModalComponent, {
          minWidth: '50vw',
          data: res.printers.filter(printer => !printer.mobile)
        });
        return dialogPrint.afterClosed();
      }),
      filter(res => !!res), // Пропускаем только если принтер выбран
      tap(selectedPrinter => {
        this.store.userSelectedPrinter = selectedPrinter;
      }),
      catchError(error => {
        this.rbs.finalScreen();
        this.sms.systemErrorMessage = error.message;
        return EMPTY;
      })
    );
  }

  private printNewLogic() {
    return this._selectPrinter().pipe(
      switchMap(() => {
        return this.service.Print({
          userid: this.store.getUserId(),
          type: 'pricetagprint',
          printerGuid: this.store.userSelectedPrinter.guid,
          splitter: this.store.PrintingInfo.splitter,
          taskTemplates: this.store.PrintingInfo.taskWithTemplate
        }, this.store.futuretasks).pipe(
          switchMap(res => {
            if (res.errorCode === 3) {
              this.rbs.finalScreen();
              const dialogReprint = this.dialog.open(ReprintConfirmModalComponent);
              return dialogReprint.afterClosed().pipe(
                switchMap((printAll: boolean) => {
                  this.rbs.setDownloadScreen();
                  return this.service.Print({
                    userid: this.store.getUserId(),
                    type: 'pricetagprint',
                    reprint: printAll ? ReprintTypes.printAll : ReprintTypes.skipPrinted,
                    splitter: this.store.PrintingInfo.splitter,
                    printerGuid: this.store.userSelectedPrinter.guid,
                    taskTemplates: this.store.PrintingInfo.taskWithTemplate
                  }, this.store.futuretasks);
                })
              );
            }
            return of(res);
          }),
          catchError((err) => {
            this.sms.systemErrorMessage = err.mes;
            return EMPTY;
          }),
          finalize(() => {
            this.rbs.finalScreen(); // Вызовется в любом случае
          })
        );
      })
    );
  }

  back() {
    this.rbs.setDownloadScreen();
    this.store.setGroupFilter(this.store.waresFilters.group).subscribe(() => {
      this.rbs.finalScreen();
      window.history.back();
    });
  }
}
