import { Component, OnInit, ViewChild } from '@angular/core';
import {
  RequestBlockScreenComponent
} from "../../../shared/components/request-block-screen/request-block-screen.component";
import { ActivatedRoute, Router } from "@angular/router";
import { NewTaskTypes } from '../../../../models/task-types.model';
import { SystemMessageService } from "../../../shared/services/system-message.service";
import { map, finalize, switchMap } from "rxjs/operators";
import { apiService } from "../../service/apiTask.service";
import { hmsResponseHandler } from "../../../../helpers/hmsHandler";
import { of } from "rxjs";

@Component({
  selector: 'app-check-task',
  templateUrl: './check-task.component.html',
  styleUrls: ['./check-task.component.css']
})
export class CheckTaskComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(
    public  apiServiceTask: apiService,
    private router: Router,
    private route: ActivatedRoute,
    private systemMessageService: SystemMessageService,
  ) { }

  ngOnInit() {
    this.getTask(NewTaskTypes.stagingKegs);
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
        switchMap(res => {
          if (Array.isArray(res.CONNECTTAP.tasks) && res.CONNECTTAP.tasks.length == 0) {
            this.checkTasksCollect("NULL")
            return of()
          }
          return of(res)
        }),
        map(hmsResponseHandler),
        map(res => res.CONNECTTAP.tasks[0]),
        finalize(() => {
          this.rbs.finalScreen()
        })
      )
      .subscribe(
        res => {
          this.apiServiceTask.taskInfo = res
          this.checkTasksCollect(res.status)
        },
        (err) => this.handleError(err.message || err || err.mes)
      );
   }

   private checkTasksCollect(status: string) {
       this.router.navigate(
         (status === "DONE" || status === "NULL") ? ['./start'] :
           status === "PROCESSING" ? ['./waiting'] :
             status === "PERFORMED" ? ['./scanner'] :
               [],
         { relativeTo: this.route.parent }
       );
   }
}
