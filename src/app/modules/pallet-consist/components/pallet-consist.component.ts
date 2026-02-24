import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PalletConsistService } from '../services/pallet-consist.service';
import { BehaviorSubject, of } from 'rxjs';
import { finalize, map, switchMap, tap } from 'rxjs/operators';
import { ComponentHandlers, ResponseHandle } from '../../../helpers/handlers';
import { RequestBlockScreenService } from '../../shared/services/request-block-screen.service';
import { BarcodeService } from '../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../models/barcode-types.model';
import { MatDialog, MatDialogRef } from '@angular/material';
import { NewTaskTypes } from '../../../models/task-types.model';
import { ReconciliationTaskInterface } from '../helpers/pallet-consist.models';
import { TaskStatus } from '../../../models/task-status';
import { ReconciliationService } from '../services/reconciliation.service';
import { PalletService } from '../../shared/services/pallet.service';
import { hmsResponseHandler } from '../../../helpers/hmsHandler';
import { checkVirtualPallet } from '../../../helpers/check-virtual-pallet';

@ComponentHandlers()
@Component({
  selector: 'app-pallet-consist',
  templateUrl: 'pallet-consist.component.html',
  styleUrls: ['pallet-consist.component.css']
})
export class PalletConsistComponent implements OnInit {

  private handleMessage: MessageHandler;
  tasks$ = new BehaviorSubject<ReconciliationTaskInterface[]>([]);
  private dialogRef: MatDialogRef<any>;

  @ViewChild('startTaskConfirm') startTaskConfirm: TemplateRef<any>;
  @ViewChild('noTaskConfirm') noTaskConfirm: TemplateRef<any>;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private service: ReconciliationService,
    private rbs: RequestBlockScreenService,
    private barcodeService: BarcodeService,
    private dialog: MatDialog,
    private palletService: PalletService,
  ) { }

  ngOnInit() {
    this.refresh();
  }

  refresh(): void {
    this.service.task$.next(null);
    this.rbs.setDownloadScreen();
    this.service.getTasks()
      .pipe(
        finalize(() => this.rbs.finalScreen()),
        map(res => res[NewTaskTypes.reconciliation] ? res[NewTaskTypes.reconciliation]['tasks'] : []),
        tap(
          res => {
            const task = res.find(item => item['status'] === TaskStatus.performed);
            if (task) {
              this.takeTask(task);
            }
          },
            err => this.handleMessage(err)
        )
      ).subscribe(this.tasks$);
  }

  onScan(value) {
    this.handleFind({value: value});
  }

  handleFind(event): void {
    if (event['value']) {
      this.rbs.setDownloadScreen();
      this.barcodeService.identifyBarcode(event['value'])
        .pipe(finalize(() => this.rbs.finalScreen()))
        .subscribe(
          res => this.handleIdentifyBarcode(res),
          err => this.handleMessage(err),
        );
    }
  }

  @ResponseHandle()
  private handleIdentifyBarcode(ans: Object): void {
    switch (ans['barcodetype']) {
      case NewBarcodeTypes.site:
        this.rbs.setDownloadScreen();
        this.palletService.getPalletBarcode(ans['barcode'])
          .pipe(
            map(hmsResponseHandler),
            finalize(() => this.rbs.finalScreen())
          )
          .subscribe(
            res => this.handleFind({value: res['barcode']}),
            err => this.handleMessage(err)
          );
        break;
      case NewBarcodeTypes.pallet:
        const taskMatch = this.tasks$.value.find(
          task => task.object &&
            (task.object.palletBarcode ?
              task.object.palletBarcode === ans['barcode'].toUpperCase() :
              task.object.positionBarcode === ans['data']['sitebarcode']
            )
        );
        const template = taskMatch ? this.startTaskConfirm : this.noTaskConfirm;
        this.dialogRef = this.dialog.open(template, {
          data: {barcode: checkVirtualPallet(ans['data']['barcode']) ? ans['data']['sitename'] : ans['barcode']}
        });
        this.dialogRef.afterClosed().subscribe(answer => {
          if (answer) {
            this.rbs.setDownloadScreen();
            const taskObservable = answer === 'takeTask' ? of(taskMatch) : this.service.postTask(ans['barcode']);
            taskObservable
              .pipe(finalize(() => this.rbs.finalScreen()))
              .subscribe(
                res => answer === 'task' ? this.refresh() : this.takeTask(<any>res),
                err => this.handleMessage(err)
              );
          }
        });
        break;
      default:
        this.handleMessage('Не верный тип шк');
        break;
    }
  }

  closeDialog(result: any = null): void {
    if (this.dialogRef) {
      this.dialogRef.close(result);
    }
  }

  private handlePostTask(ans: Object): void {
    this.service.task$.next({...ans, uid: ans['docs'][0]['guid']});
    this.router.navigate(['reconciliation'], {relativeTo: this.route.parent}).then();
  }

  takeTask(task: ReconciliationTaskInterface): void {
    if (task.status !== TaskStatus.performed) {
      this.rbs.setDownloadScreen();
      this.service.setTaskStatus(task.guid, TaskStatus.performed)
        .pipe(
          finalize(() => this.rbs.finalScreen()),
          switchMap(res => this.service.getTask(task.guid))
        )
        .subscribe(
          res => this.handlePostTask(res),
          err => this.handleMessage(err)
        );
    } else {
      this.rbs.setDownloadScreen();
      this.service.getTask(task.guid)
        .pipe(finalize(() => this.rbs.finalScreen()))
        .subscribe(
          res => this.handlePostTask(res),
          err => this.handleMessage(err)
        );
    }
  }

}
