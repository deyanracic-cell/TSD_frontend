import { Component, OnInit, ViewChild } from '@angular/core';
import { PickingGoodsApiService } from '../../services/picking-goods-api.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { ActivatedRoute, Router } from '@angular/router';
import { SystemMessageService } from '../../../shared/services/system-message.service';

@Component({
  selector: 'app-complete-task',
  templateUrl: './complete-task.component.html',
})
export class CompleteTaskComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(
    private pickingGoodsApiService: PickingGoodsApiService,
    private router: Router,
    private route: ActivatedRoute,
    private systemMessageService: SystemMessageService,
  ) { }

  ngOnInit() {
    this.systemMessageService.clearMessages();
    this.route.params.subscribe(
      (params: any) => {
        if (params['error'] === 'pallets_empty') {
          this.systemMessageService.systemErrorMessage = 'Товар, указанный в заказе отсутствует.'
        }
      }
    );
    this.rbs.finalScreen();
  }

  completeTask(): void {
    this.rbs.setDownloadScreen();
    this.pickingGoodsApiService.closeTask().subscribe(
      (res: any) => this.handleCloseTask(res),
      (err: any) => this.handleError(err)
    );
  }

  private handleCloseTask(ans: any): void {
    if (ans.error === true) {
      this.handleError(ans.message);
    } else if (ans.success === true) {
      this.router.navigate(['menu'], {relativeTo: this.route.root});
    } else {
      this.handleError('Не известный ответ сервера');
    }
  }

  private handleError(err: string): void {
    this.systemMessageService.systemErrorMessage = err;
    this.rbs.finalScreen();
  }
}
