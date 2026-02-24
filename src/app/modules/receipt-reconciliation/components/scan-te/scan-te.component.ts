import {Component, OnDestroy, OnInit} from '@angular/core';
import {RequestBlockScreenService} from "../../../shared/services/request-block-screen.service";
import {TaskInfoApiService} from "../../services/task-info-api.service";
import {finalize, switchMap, takeUntil, tap, catchError} from "rxjs/operators";
import {DocInfoApiService} from "../../services/doc-info-api.service";
import {
  DocumentList,
  WaresDataList,
} from "../../interfaces/document.interface";
import {TaskCreate, TaskInfo, TaskType} from "../../interfaces/task.interface";
import {ActivatedRoute, Router} from "@angular/router";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {Observable, Subject, throwError} from "rxjs";
import {ErrorHandleService} from "../../services/error-handle.service";
import {TaskStatusRus} from 'app/models/task-status';
import {CommonReceiptService} from "../../../receipt-wares/services/common.service";
import {WaresListService} from "../../services/wares-list.service";

@Component({
  selector: 'app-scan-te',
  templateUrl: './scan-te.component.html',
  styleUrls: ['./scan-te.component.css']
})
export class ScanTEComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  taskInfo: TaskInfo[]
  showBacToList = false

  constructor(
    private rbs: RequestBlockScreenService,
    private taskService: TaskInfoApiService,
    private docService: DocInfoApiService,
    private waresListService: WaresListService,
    private router: Router,
    private route: ActivatedRoute,
    private messenger: SystemMessageService,
    private errorHandle: ErrorHandleService,
    public commonServices: CommonReceiptService,
  ) { }

  ngOnInit() {
    if (this.docService.guidRecalculationDoc.length > 0) {
      this.showBacToList = true
    }
    this.checkActiveTask()
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  backToMenu() {
    this.commonServices.redirect('./', this.route)
  }

  back() {
    this.redirect()
  }

  // Получаем активное задание
  checkActiveTask() {
    this.rbs.setDownloadScreen();
    this.taskService.getTasks()
      .pipe(
        tap((res: TaskType) => {
            if (res.RECEIPTRECALCULATION) {
              this.taskService.taskList = res.RECEIPTRECALCULATION.tasks.map(task => ({
                ...task,
                statusName: TaskStatusRus[task.status]
              }));
              this.taskInfo = this.taskService.taskList
            }
          }
        ),
        takeUntil(this.destroy$),
        finalize(() => this.rbs.finalScreen()),
      ).subscribe({
      error: err => this.errorHandle.errorAlarm(err)
    });
  }

  changeColor(status: string): string {
    switch (status) {
      case ('SUSPENDED') : return `btn-danger`;
      case ('CANCEL') : return `btn-secondary`;
      case ('CLOSE') : return `btn-secondary`;
      case ('PREPARATION') : return `btn-warning`;
      case ('RECHECK') : return `btn-warning`;
      case ('DONE') : return `btn-success`;
      default: return `btn-primary`
    }
  }

  findDocument(palletBarcode: string) {
    this.rbs.setDownloadScreen();
    this.docService.getPalletDoc(palletBarcode)
      .pipe(
        switchMap((res: DocumentList) => {
          this.docService.clearDoc()
          this.docService.guidRecalculationDoc = res.guidreceiptRecalculation;
          this.docService.guidReceiptDoc = res.guidreceiptWares
          this.taskService.taskGUID = res.guidtask
          return this.waresListService.getWaresList(res.guidreceiptRecalculation);
        }),
        catchError((err) => {
          if ((err && err.message) && err.message.includes("Задания не найдены")) {
            return this.createTask(palletBarcode);
          } else {
            return throwError(err);
          }
        }),
        finalize(() => this.rbs.finalScreen()),
        takeUntil(this.destroy$),
      )
      .subscribe({
        next: (res: WaresDataList) => {
          this.docService.flagCallAPI = true;
          this.waresListService.clearListWares()
          this.waresListService.fillListWares(res.listWaresReceipts, res.listWaresRecalculation)
          this.redirect();
        },
        error: err => {
          this.docService.flagCallAPI = false;
          this.errorHandle.errorAlarm(err)
        },
      });
  }

  private createTask(barcode: string): Observable<WaresDataList> {
    return this.taskService.createTask(barcode).pipe(
      tap((res: TaskCreate) => {
        this.docService.guidRecalculationDoc = res.receiptRecalculation.guid
        this.taskService.taskGUID = res.task
      }),
      switchMap((res: TaskCreate) => {
        return this.waresListService.getWaresList(res.receiptRecalculation.guid)
      })
    );
  }

  redirect() {
    if (this.docService.guidRecalculationDoc) {
      this.router.navigate(['list'], {relativeTo: this.route.parent})
    } else {
      this.messenger.systemErrorMessage = "Не хватает нужных данных. Попробуйте еще раз"
    }
  }

  onScan(value) {
    this.onScanBarcode({value});
  }

  onScanBarcode(event: any): void {
    if (event.value || event.value !== '') {
      this.findDocument(event.value)
    } else {
      this.messenger.systemErrorMessage = "Отсканируйте или введите код паллеты"
    }
  }
}
