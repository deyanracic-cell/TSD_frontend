import {Component, ViewChild, OnInit} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DefaultService } from '../../../shared/services/default.service';
import { TaskService } from '../../../shared/services/task.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import {ApiCommonService} from "../../../moving/services/api.common.service";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {StoreWareService} from "../../../moving/store/store-ware.service";
import {RecyclingWareService} from "../../models/ware";
import {ApiRecyclingbaseService} from "../../services/api.recyclingbase.service";
import {switchMap} from "rxjs/operators";
import {of} from "rxjs";

@Component({
  selector: 'app-task-creation',
  templateUrl: './task-creation.component.html',
  styleUrls: ['./task-creation.component.css']
})
export class TaskCreationComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  errorMsg: string;
  _textBtn: string;
  _textBtn1: string;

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
  ) {
    this.errorMsg = '';
    this._textBtn = 'Создать переработку';
    this._textBtn1 = 'Назад в главное меню';
  }

  ngOnInit() {
    if (this.recyclingWare.document !== undefined) {
      if (this.recyclingWare.document.guid !== '' && this.recyclingWare.document.guid !== undefined) {
        this.router.navigate(['scanning'], { relativeTo: this.route.parent });
      }
    }
  }
  // Создания документа переработки-------------------------------
  startNewTask(): void {
    this.rbs.setDownloadScreen();
    this.api.CreateDocument({ userid: this.commonApi.getUserId() })
      .subscribe(
        res => {
          this.recyclingWare.document = res.data;
          this.rbs.finalScreen();
          this.router.navigate(['scanning'], { relativeTo: this.route.parent });
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.mes || error.message;
        });
  }
  // --------------------------------------------------------------------------------------
  backMenu(): void {
    this.router.navigate(['menu'], {relativeTo: this.route.root});
  }
}
