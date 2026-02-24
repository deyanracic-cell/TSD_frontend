import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { PickingService } from '../../services/picking.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';

@Component({
  selector: 'app-complete-task',
  templateUrl: './complete-task.component.html',
  styleUrls: ['./complete-task.component.css']
})
export class PickingGoodsCompleteTaskComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  errorMsg: string;
  btnClass: string;

  constructor(
    private pickingService: PickingService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  private handleError(msg: string): void {
    this.errorMsg = msg;
    this.rbs.finalScreen();
  }

  ngOnInit() {
    this.errorMsg = '';
    this.btnClass = '';
  }

  completeTask(): void {
    this.errorMsg = '';
    this.btnClass = 'disabled';
    this.rbs.setDownloadScreen();

    this.pickingService
        .close()
        .subscribe(
          (res: any) => this.handleCompleteTaskAnswer(res),
          (err: any) => this.handleError(err)
        );
  }

  private handleCompleteTaskAnswer(ans: Object): void {
    if (ans['error'] === false) {
      this.pickingService.initService();
      this.router.navigate(['menu'], {relativeTo: this.route.root});
    } else {
      this.handleError(ans['mes']);
    }
  }
}
