import {Component, OnInit, ViewChild} from '@angular/core';
import {CommonReceiptService} from "../../../receipt-wares/services/common.service";
import {ActivatedRoute} from "@angular/router";
import {CateringApiService} from "../../../catering/services/catering-api.service";
import {ApiMarkdownService} from "../../services/api-markdown.service";
import {RestService} from "../../../shared/services/rest.service";
import {SelectTaskServicec} from "../../services/task.service";
import {catchError, tap} from "rxjs/operators";
import {throwError} from "rxjs";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {
  RequestBlockScreenComponent
} from "../../../shared/components/request-block-screen/request-block-screen.component";

@Component({
  selector: 'app-start-menu',
  templateUrl: './start-menu.component.html',
  styleUrls: ['./start-menu.component.css']
})
export class StartMenuComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(
    public commonServices: CommonReceiptService,
    private route: ActivatedRoute,
    private apiService: ApiMarkdownService,
    private _rest: RestService,
    public taskService: SelectTaskServicec,
    private sms: SystemMessageService,
  ) { }

  ngOnInit() {
    this.findUserTasks()
  }

  startTask() {
    this.apiService.startTask(this._rest.auth.id).subscribe(
      (res) => {
        this.taskService.selectTask = res.task
        this.taskService.selectRevaluationSecondGrade = res.revaluationSecondGrade
        this.commonServices.redirect("scan-ware", this.route);
      }
    )
  }

  flowError(error) {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }

  findUserTasks() {
    this.apiService.getUserTask(this._rest.auth.id).pipe(
      tap(res => this.commonServices.isReturnGeneralError(res)),
      catchError(err => {
        this.flowError(err);
        return throwError(() => err);
      })
    ).subscribe(
      (res) => {
        if (res.REVALUATIONSECONDGRADE && res.REVALUATIONSECONDGRADE.tasks[0]) {
          this.taskService.selectTask = res.REVALUATIONSECONDGRADE.tasks[0].guid
          if (res.REVALUATIONSECONDGRADE.tasks[0].status === 'PERFORMED') {
            this.sms.systemErrorMessage = "У пользователя уже есть активное задание"
          }
        }
      }
    )
  }

  continueTask() {
    this.apiService.getUserDetails(this._rest.auth.id, this.taskService.getInfTask).pipe(
      tap(res => this.commonServices.isReturnGeneralError(res)),
      catchError(err => {
        this.flowError(err);
        return throwError(() => err);
      })
    ).subscribe(
      (res) => {
        this.taskService.selectRevaluationSecondGrade = res.docs[0].guid
        this.commonServices.redirect("scan-ware", this.route);
      }
    )
  }

  leave() {
     this.commonServices.redirect("menu", "");
  }


}
