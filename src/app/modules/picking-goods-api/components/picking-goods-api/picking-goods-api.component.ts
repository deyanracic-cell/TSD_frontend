import { Component, OnInit, ViewChild } from '@angular/core';
import { PickingGoodsApiService } from '../../services/picking-goods-api.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from '../../../shared/services/system-message.service';

@Component({
  selector: 'app-picking-goods-api',
  templateUrl: './picking-goods-api.component.html',
})

export class PickingGoodsApiComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  header: string;
  showFind: boolean;
  showRenew: boolean;

  constructor(
    private pickingGoodsApiService: PickingGoodsApiService,
    private router: Router,
    private route: ActivatedRoute,
    private systemMessageService: SystemMessageService,
  ) { }

  ngOnInit() {
    this.systemMessageService.clearMessages();
    this.header = 'Получение информации';
    this.showFind = false;
    this.getActiveTask();
  }

  getActiveTask() {
    this.systemMessageService.clearMessages();
    this.showRenew = false;
    this.rbs.setDownloadScreen();
    this.pickingGoodsApiService.activeTask().subscribe(
      (res: any) => this.handleActiveTask(res),
      (err: any) => {
        this.handleError(err);
        this.showFind = false;
        this.showRenew = true;
        this.header = 'Произошла ошибка при получении активной задачи на отборку. Пожалуйста, попробуйте снова.';
      }
    )
  }

  private handleActiveTask(ans: any): void {
    this.rbs.finalScreen();
    if (ans.error === true) {
      if (ans.code === 3) {
        this.header = 'Отсканируйте QR-код';
        this.showFind = true;
        this.showRenew = false;
      } else if (ans.code === 4) {
        this.systemMessageService.systemErrorMessage = ans.message + '. Задача закрыта, отсканируйте новую.';
        this.showFind = true;
        this.showRenew = false;
      } else {
        this.handleError(ans.message);
      }
    } else {
      this.pickingGoodsApiService.virtualPallet = ans.virtual_pallet;
      this.router.navigate(['pallet'], { relativeTo: this.route.parent });
    }
  }

  handleInput(event: any): void {
    const code: string = this.pickingGoodsApiService.getDecodeString(event.value);
    this.systemMessageService.clearMessages();
    this.rbs.setDownloadScreen();
    this.pickingGoodsApiService.createTask(code).subscribe(
      (res: any) => this.handleCreateTask(res),
      (err: any) => {
        this.handleError(err);
        this.showFind = false;
        this.showRenew = true;
        this.header = 'Произошла ошибка при создании задачи на отборку. Пожалуйста, попробуйте снова.';
      }
    );
  }

  onScan(value) {
    this.handleInput({value})
  }

  private handleCreateTask(ans: any): void {
    if (ans.error === true) {
      this.systemMessageService.systemErrorMessage = ans.message;
      if (ans.pallets_empty === true) {
        this.pickingGoodsApiService.closeTask().subscribe(
          (res: any) => {
            if (res.success === true) {
              this.systemMessageService.systemErrorMessage += '. Задача закрыта.';
              this.rbs.finalScreen();
            } else {
              this.handleError(res.message);
            }
          },
          (err: any) => this.handleError(err)
        )
      } else {
        this.rbs.finalScreen();
      }
    } else {
      this.pickingGoodsApiService.virtualPallet = ans.virtual_pallet;
      this.router.navigate(['pallet'], { relativeTo: this.route.parent });
    }
  }

  private handleError(err: string): void {
    this.systemMessageService.systemErrorMessage = err;
    this.rbs.finalScreen();
  }

}
