import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { TaskService } from '../../../shared/services/task.service';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';

@Component({
  selector: 'app-pallet-inventory-begin',
  templateUrl: './pallet-inventory-begin.component.html',
  styleUrls: ['./pallet-inventory-begin.component.css']
})
export class PalletInventoryBeginComponent implements OnInit {

  errorMsg: string;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private taskService: TaskService,
    private rbs: RequestBlockScreenService
  ) {}

  private handleError(msg: string): void {
    this.errorMsg = msg;
    this.rbs.finalScreen();
  }

  ngOnInit() {
    this.errorMsg = '';
  }

  handleStartBtnClick(): void {
    this.errorMsg = '';
    this.rbs.setDownloadScreen();

    this.taskService
        .createTask()
        .subscribe(
          (res: any) => this.handleAnswer(res),
          (err: any) => this.handleError(err)
        );
  }

  private handleAnswer(ans: any): void {
    this.rbs.finalScreen();
    if (ans.error === false) {
      this.taskService.taskid = ans.taskid;
      this.taskService.tasknumber = ans.tasknumber;
      this.router.navigate(['scanner'], {relativeTo: this.route.parent});
    } else {
      this.errorMsg = ans.mes;
      this.rbs.finalScreen();
    }
  }

}
