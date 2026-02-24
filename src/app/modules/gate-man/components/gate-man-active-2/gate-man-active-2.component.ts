import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';

import { GateManService } from '../../services/gate-man.service';
import { GateQueueService } from '../../../shared/services/gate-queue.service';
import { GateManViewComponent } from '../gate-man-view/gate-man-view.component';

@Component({
  selector: 'app-gate-man-active-2',
  templateUrl: './gate-man-active-2.component.html',
  styleUrls: ['./gate-man-active-2.component.css']
})
export class GateManActive2Component implements OnInit {

  @Output()
  event = new EventEmitter();

  @ViewChild(GateManViewComponent)
  gMV: GateManViewComponent;

  constructor(
    private gateQueueService: GateQueueService,
    public localService: GateManService,
    private gate_man_view: GateManViewComponent
  ) {}

  ngOnInit() {
    this.getData();
  }

  swipe(action) {
    if (action === 'swiperight') {
      this.localService._active1Param = 'active';
      this.localService._active2Param = '';
      this.gate_man_view.ngOnInit();
      return;
    }
  }

  private getData(): void {
    this.gateQueueService
        .getGatesStatus()
        .subscribe(
          (res: any) => this.handleAnswer(res),
          (err: any) => this.sendError(err)
        );
  }

  private handleAnswer(ans: any): void {
    if (ans.length > 0) {
      this.localService.suppliers = ans;
      this.addGatesAtSupplersArray();
      this.sendError();
    } else {
      this.sendError('Нет данных по загруженности ворот');
    }
  }

  private addGatesAtSupplersArray(): void {
    for (const item of this.localService.suppliersQueue) {
      item['gateName'] = this.getGateName(item['ID_GATE_QUEUE']);
    }

    this.localService
        .suppliersQueue = this.localService
                              .suppliersQueue
                              .filter(this.filterNotDeadSuppler);
  }

  private filterNotDeadSuppler(item: Object) {
    if (item['STATUS'] !== 0 && item['STATUS'] !== 5 && item['STATUS'] !== 4) {
      return item;
    }
  }

  getGateName(id: number): string {
    for(const item of this.localService.suppliers) {
      if (item['GATE_QUEUE_ID'] === id) {
        return item['NAMEZONE'];
      }
    }

    return '';
  }

  private sendError(mes = ''): void {
    this.event.emit({
      error: true,
      mes: mes
    });
  }
}
