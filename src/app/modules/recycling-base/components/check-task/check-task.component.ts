import { Component, ViewChild, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DefaultService } from '../../../shared/services/default.service';
import { TaskService } from '../../../shared/services/task.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import {ApiCommonService} from "../../../moving/services/api.common.service";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {StoreWareService} from "../../../moving/store/store-ware.service";
import {switchMap} from "rxjs/operators";
import {of} from "rxjs";
import {RecyclingWareService} from "../../models/ware";
import {ApiRecyclingbaseService} from "../../services/api.recyclingbase.service";

@Component({
  selector: 'app-check-task',
  templateUrl: './check-task.component.html',
  styleUrls: ['./check-task.component.scss']
})
export class CheckTaskComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;


  constructor(
    private router: Router,
    private localService: DefaultService,
    private taskService: TaskService,
    private route: ActivatedRoute,
    private api: ApiRecyclingbaseService,
    private commonApi: ApiCommonService,
    private sms: SystemMessageService,
    private store: StoreWareService,
    private recyclingWare: RecyclingWareService
  ) {}

  ngOnInit(): void {
    this.rbs.setDownloadScreen();
    // Метод который проверяет на наличие активного документа -----------------------------------
    this.api.GetActiveRecyclingDoc(this.commonApi.getUserId())
      .pipe(
        switchMap(res => {
          if (res.errorCode === 1) {
            this.router.navigate(['start'], { relativeTo: this.route.parent });
          }
          return of(res);
        }),
        switchMap(res => {
          if (res.data) {
            this.recyclingWare.document = res.data;
            this.router.navigate(['scanning'], { relativeTo: this.route.parent });
          }
          return of(res);
        })
      )
      .subscribe(
        res => {
          this.rbs.finalScreen();
        });
    // -------------------------------------------------------------------------------------------
  }


}
