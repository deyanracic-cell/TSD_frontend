import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ReconciliationService } from '../../services/reconciliation.service';
import { ReconciliationTaskInterface, ReconciliationWareInterface } from '../../helpers/pallet-consist.models';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { finalize, map, switchMap, take, takeUntil, tap } from 'rxjs/operators';
import { PalletService } from '../../../shared/services/pallet.service';
import { hmsResponseHandler } from '../../../../helpers/hmsHandler';
import { ComponentHandlers } from '../../../../helpers/handlers';
import { MatDialog } from '@angular/material';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { CalculatorService } from '../../../shared/services/calculator.service';
import { DatePipe } from '@angular/common';
import { TaskStatus } from '../../../../models/task-status';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { CalcCommonComponent } from '../../../shared/components/calculator/calc-common/calc-common.component';

@ComponentHandlers()
@Component({
  selector: 'app-pallet-consist-reconciliation',
  templateUrl: './pallet-consist-reconciliation.component.html',
  styleUrls: ['./pallet-consist-reconciliation.component.css']
})
export class PalletConsistReconciliationComponent implements OnInit {

  handleMessage: MessageHandler;
  flowMode = false;
  private waresObject: {[wareCode: string]: ReconciliationWareInterface} = {};
  scannedWare: Object = null;
  taskStatus = TaskStatus;

  @ViewChild('closeConfirm')
  private closeConfirm: TemplateRef<any>;
  @ViewChild(CalcCommonComponent)
  private calc: CalcCommonComponent;

  constructor(
    private service: ReconciliationService,
    private palletService: PalletService,
    private rbs: RequestBlockScreenService,
    private dialog: MatDialog,
    private barcodeService: BarcodeService,
    private calculator: CalculatorService,
    private datePipe: DatePipe,
    private router: Router,
  ) { }

  get task(): ReconciliationTaskInterface {
    const value: ReconciliationTaskInterface = this.service.task$.value;
    const code = this.scannedWare && this.scannedWare['data'] && this.scannedWare['data']['code'];
    return code ?
      {...value, wares: value.wares.sort((a, b) => {
          if (a['waresCode'] === b['waresCode']) {
            return 0;
          }
          if (a['waresCode'] === code) {
            return -1;
          }
          if (b['waresCode'] === code) {
            return 1;
          }
        })} : value;
  }

  ngOnInit() {
    if (this.service.task$.value) {
      this.getWares();
    } else {
      this.router.navigate(['/palletconsist']).then();
    }
  }

  getWares(): void {
    this.rbs.setDownloadScreen();
    const palletObservable = this.task.object.palletBarcode ?
      of(this.task.object.palletBarcode) :
      this.palletService.getPalletBarcode(this.task.object.positionBarcode)
        .pipe(map(res => res['barcode']));
    palletObservable.subscribe(palletBarcode => {
      this.palletService.getPalletInfo(palletBarcode)
        .pipe(
          map(hmsResponseHandler),
          finalize(() => this.rbs.finalScreen()),
        ).subscribe(
        ans => {
          this.waresObject = {};
          ans['waresSet'].forEach((ware: ReconciliationWareInterface) => {
            const dateItem = {date: ware.bestbeforedate, quantity: ware.quantity};
            if (this.waresObject[ware.waresCode]) {
              this.waresObject[ware.waresCode].quantity += ware.quantity;
              this.waresObject[ware.waresCode].dates.push(dateItem);
            } else {
              this.waresObject[ware.waresCode] = {...ware, dates: [dateItem], checked: 0};
            }
          });
          this.task.rows.forEach(row => {
            this.checkedWares(row.wares || {}, row.quantity);
          });
          this.service.task$.next({
            ...this.task,
            wares: Object.keys(this.waresObject).map(key => this.waresObject[key])
          });
          console.log(this.service.task$.value);
        },
        err => this.handleMessage(err)
      );
    });
  }

  onScan(value): void {
    this.handleFind({value: value});
  }


  handleFind(event): void {
    if (event['value']) {
      this.rbs.setDownloadScreen();
      this.barcodeService.identifyBarcode(event['value'])
        .pipe(
          map(hmsResponseHandler),
          finalize(() => this.rbs.finalScreen())
        ).subscribe(
          res => this.handleIdentifyBarcode(res),
          err => this.handleMessage(err)
      );
    }
  }

  handleIdentifyBarcode(ans: Object): void {
    const ware = this.waresObject[ans['data']['code']];
    switch (ans['barcodetype']) {
      case NewBarcodeTypes.wares:
        this.scannedWare = ans;
        if (this.flowMode) {
          const addCount = parseFloat(ans['data']['quantity']) * parseFloat(ans['data']['unit']['ratio']);
          const count = ware ? this.waresObject[ans['data']['code']].checked + addCount : addCount;
          this.service.reconciliationRows({
            waresBarcode: ans['barcode'],
            waresCount: count
          })
            .pipe(finalize(() => this.rbs.finalScreen()))
            .subscribe(
              () => {
                this.checkedWares(ans['data'], count);
              },
              err => this.handleMessage(err)
            );
        } else {
          this.calc.showModal(ans['data'], ware ? ware.checked : 0);
          const s = this.calc.changeOn
            .pipe(
              takeUntil(this.calc.cancelOn.pipe(take(1))),
              switchMap((result) => {
                if (result) {
                  this.rbs.setDownloadScreen();
                  return this.service.reconciliationRows({waresBarcode: ans['barcode'], waresCount: result['value']})
                    .pipe(
                      finalize(() => this.rbs.finalScreen()),
                      tap(
                        () => this.checkedWares(ans['data'], result['value']),
                        err => this.handleMessage(err),
                      ),
                    );
                }
                return of(null)
              })
            )
            .subscribe(
              () => s.unsubscribe(),
              err => this.handleMessage(err)
            );
          // const calc = this.calculator.open(ans['data'], ware ? ware.checked : 0);
          // calc.afterClosed().subscribe(result => {});
        }
        break;
      default:
        this.handleMessage('Не верный тип ШК');
    }
  }

  checkedWares(ware: {code?: string, name?: string, weightbarcode?: boolean}, value: number): void {
    if (value) {
      if (this.waresObject[ware['code']]) {
        this.waresObject[ware['code']].checked = value;
      } else {
        const wareItem: ReconciliationWareInterface = {
          dates: [{date: this.datePipe.transform(new Date(), 'yyyy-MM-ddThh:mm:ssZ'), quantity: value}],
          quantity: 0,
          waresCode: ware.code,
          waresName: ware.name,
          weightbarcode: ware.weightbarcode,
          checked: value,
        };
        this.waresObject[ware.code] = wareItem;
        this.service.task$.next({...this.task, wares: [...this.task.wares, wareItem]});
      }
    }
  }

  deleteWare(ware: ReconciliationWareInterface): void {
    const dialog = this.dialog.open(this.closeConfirm, {data: 'удалить товар'});
    console.log(dialog);
    dialog.afterClosed().subscribe(answer => {
      if (answer) {
        this.rbs.setDownloadScreen();
        this.service.reconciliationRows({waresCount: 0, waresBarcode: ware.waresCode})
          .pipe(finalize(() => this.rbs.finalScreen()))
          .subscribe(
            () => {
              this.waresObject[ware.waresCode].checked = 0;
              this.service.task$.next({
                ...this.task,
                wares: this.task.wares.filter(w => w.quantity + w.checked)
              });
            },
            err => this.handleMessage(err)
          );
      }
    });
  }

  completeTask(params: {status?: TaskStatus, data?: string} = {}): void {
    const dialog = this.dialog.open(this.closeConfirm, {data: params.data || 'завершить задание'});
    dialog.afterClosed().subscribe(answer => {
      if (answer) {
        this.rbs.setDownloadScreen();
        this.service.setTaskStatus(this.task.guid, params.status || TaskStatus.done)
          .pipe(finalize(() => this.rbs.finalScreen()))
          .subscribe(
            () => this.router.navigate(['/palletconsist']).then(() => this.service.task$.next(null)),
            err => this.handleMessage(err)
          );
      }
    });
  }
}
