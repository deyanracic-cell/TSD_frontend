import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { interval, Subject } from 'rxjs';
import { map, takeUntil, takeWhile, tap } from 'rxjs/operators';
import { NewTaskTypes } from "../../../../models/task-types.model";
import { SystemMessageService } from "../../../shared/services/system-message.service";
import { apiService } from "../../service/apiTask.service";
import { hmsResponseHandler } from "../../../../helpers/hmsHandler";
import { TaskInfo } from "../../interfaces/task.interface";
import { headerDoc } from "../../interfaces/document.interface";

@Component({
  selector: 'app-waiting-page',
  templateUrl: './waiting-page.component.html',
  styleUrls: ['./waiting-page.component.css']
})
export class WaitingPageComponent implements OnInit {
  textBtnBack = 'Вернуться в меню заданий'
  private destroy$ = new Subject<void>();
  private requestCancelled$ = new Subject<void>();
  private cancelButtonClicked$ = new Subject<void>();
  statusFin: string

  constructor(
    public  apiServiceTask: apiService,
    private router: Router,
    private route: ActivatedRoute,
    private systemMessageService: SystemMessageService,
  ) { }

  ngOnInit() {
    this.oneResponse()
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  public backToMenu(): void {
    this.cancelButtonClicked$.next(); // Отправить сигнал об отмене запроса
    this.router.navigate(['../menu'], { relativeTo: this.route.parent });
  }

  private handleError(err: string): void {
    this.systemMessageService.systemErrorMessage = err;
  }

  public oneResponse(): void {
    this.apiServiceTask.getInfoActiveTask(NewTaskTypes.stagingKegs)
      .pipe(
        map(hmsResponseHandler),
        map(res => res.CONNECTTAP.tasks[0]),
        tap((res: TaskInfo) => {
          if (res.mes.length > 0) {
            this.systemMessageService.systemErrorMessageKegs = res.mes;
            this.requestCancelled$.next();
            this.router.navigate(['./scanner'], { relativeTo: this.route.parent });
          }
        })
      )
      .subscribe((res: TaskInfo) => {
          if (!this.success(res.status)) {
            this.responseFromServer()
          }
        },
      (err: any) => {
        this.handleError(err.message || err || err.mes)
        this.router.navigate(['./scanner'], { relativeTo: this.route.parent });
    })
  }

  private responseFromServer(): void {
    const intervalTime = 20000;
    const destroy$ = new Subject<void>();

    interval(intervalTime).pipe(
      takeWhile(() => this.statusFin == "PROCESSING"),
      takeUntil(this.requestCancelled$),
      takeUntil(this.cancelButtonClicked$),
      takeUntil(destroy$),
    ).subscribe(() => {
      this.apiServiceTask.getInfoActiveTask(NewTaskTypes.stagingKegs)
        .pipe(
          map(hmsResponseHandler),
          map((res: headerDoc) => res.CONNECTTAP.tasks[0]),
          tap((res: TaskInfo) => {
            if (this.success(res.status)) {
              this.requestCancelled$.next();
            }
          }),
          tap((res: TaskInfo) => {
            if (res.mes.length > 0) {
              this.systemMessageService.systemErrorMessageKegs = res.mes;
              this.requestCancelled$.next();
              this.router.navigate(['./scanner'], { relativeTo: this.route.parent });
            }
          })
        )
        .subscribe(
          () => {},
        (err: any) => {
          this.handleError(err.message || err || err.mes)
          this.router.navigate(['./scanner'], { relativeTo: this.route.parent });
        }
      );
    });
  }

  public success(status: string): boolean {
    if (status === "DONE") {
      this.systemMessageService.systemSuccessMessage = "Задание успешно завершенно";
      this.router.navigate(['./'], { relativeTo: this.route.parent })
      return true
    } else {
      this.statusFin = status
      return false
    }
  }
}
