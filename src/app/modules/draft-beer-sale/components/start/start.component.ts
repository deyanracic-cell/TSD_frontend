import { Component, OnInit, ViewChild } from "@angular/core";
import { RequestBlockScreenComponent } from "../../../shared/components/request-block-screen/request-block-screen.component";
import { ActivatedRoute, Router } from "@angular/router";
import { NewTaskTypes } from "../../../../models/task-types.model";
import { SystemMessageService } from "../../../shared/services/system-message.service";
import { apiService } from "../../service/apiTask.service";
import { map, finalize, switchMap } from "rxjs/operators";
import { hmsResponseHandler } from "app/helpers/hmsHandler";
import { of } from "rxjs";

@Component({
  selector: "app-start-beer-sale",
  templateUrl: "./start.component.html",
  styleUrls: ["./start.component.css"],
})
export class StartComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(
    public apiServiceTask: apiService,
    private router: Router,
    private route: ActivatedRoute,
    private systemMessageService: SystemMessageService
  ) {}

  ngOnInit() {
    this.getTask(NewTaskTypes.draftBeerLabelPrint);
  }

  private handleError(err: string): void {
    this.systemMessageService.systemErrorMessage = err;
    this.rbs.finalScreen();
  }

  private getTask(tasktype: string): void {
    this.rbs.setDownloadScreen();
    this.apiServiceTask
      .getInfoActiveTask(tasktype)
      .pipe(
        switchMap((res) => {
          if (
            !res.DRAFTBEERSALE ||
            (Array.isArray(res.DRAFTBEERSALE.tasks) &&
              res.DRAFTBEERSALE.tasks.length == 0)
          ) {
            this.checkTaskStatus();
            return of();
          }
          return of(res);
        }),
        map(hmsResponseHandler),
        map((res) => res.DRAFTBEERSALE.tasks[0]),
        finalize(() => {
          this.rbs.finalScreen();
        })
      )
      .subscribe(
        (res) => {
          this.apiServiceTask.taskInfo = res;
          this.checkTaskStatus(res.status);
        },
        (err) => this.handleError(err.message || err || err.mes)
      );
  }

  private checkTaskStatus(status: string | null = null) {
    this.router.navigate(
      status === "DONE" || !status
        ? ["./start"]
        : status === "PERFORMED"
        ? ["./scanner"]
        : [],
      { relativeTo: this.route.parent }
    );
  }
}
