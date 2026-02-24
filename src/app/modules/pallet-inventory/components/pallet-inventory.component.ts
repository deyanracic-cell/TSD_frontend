import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { TaskService } from '../../shared/services/task.service';
import { NewTaskTypes } from '../../../models/task-types.model';
import { QueryProgressBarComponent } from '../../shared/components/query-progress-bar/query-progress-bar.component';
import { PalletInventoryService } from '../services/pallet-inventory.service';

@Component({
  selector: 'app-pallet-inventory',
  templateUrl: './pallet-inventory.component.html',
  styleUrls: ['./pallet-inventory.component.css']
})
export class PalletInventoryComponent implements OnInit {

  @ViewChild(QueryProgressBarComponent)
  qpb: QueryProgressBarComponent;

  errorMsg: string;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private taskService: TaskService,
    private localService: PalletInventoryService
  ) { }

  ngOnInit() {
    this.taskService.typecode = NewTaskTypes.palletInventory;
    this.errorMsg = '';
    this.qpb.showBar();

    this.taskService
        .getExistingTask()
        .subscribe(
          (res: any) => this.handleAnswer(res),
          (err: any) => this.errorMsg = err
        );
  }

  private handleAnswer(ans: any): void {
    if (ans.error === false) {
      this.taskService.taskid = ans.taskid;
      this.taskService.tasknumber = ans.tasknumber;
      this.getTaskWares();
    } else {
      this.router.navigate(['begin'], {relativeTo: this.route.parent});
    }
  }

  private getTaskWares(): void {
    this.taskService
        .getTaskWares(this.taskService.taskid)
        .subscribe(
          (res: any) => this.handleGetWaresAnswer(res),
          (err: any) => this.errorMsg = err
        );
  }

  private handleGetWaresAnswer(ans: any): void {
    if (ans.error === false) {
      //В этом может быть проблемма
      this.localService.waresArrayFromTaskService = ans.data;
      this.taskService.pallet = { barcode: '###' };
      this.router.navigate(['scanner'], {relativeTo: this.route.parent});
    } else {
      this.errorMsg = ans.mes;
      this.qpb.hideBar();
    }
  }

}
