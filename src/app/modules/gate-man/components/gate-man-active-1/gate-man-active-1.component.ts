import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';

import { GateManService } from '../../services/gate-man.service';
import { GateQueueService } from '../../../shared/services/gate-queue.service';
import { GateManInfoComponent } from '../modal/gate-man-info/gate-man-info.component';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { GateManViewComponent } from '../gate-man-view/gate-man-view.component';

@Component({
  selector: 'app-gate-man-active-1',
  templateUrl: './gate-man-active-1.component.html',
  styleUrls: ['./gate-man-active-1.component.css']
})
export class GateManActive1Component implements OnInit {

  @Output()
  event = new EventEmitter();

  @ViewChild(AreYouSureComponent)
  areYouSureComponent: AreYouSureComponent;

  @ViewChild(GateManInfoComponent)
  infoComponent: GateManInfoComponent;

  @ViewChild(GateManViewComponent)
  gMV: GateManViewComponent;

  public userFilter: any = {
    OBJNAME: ''
  };
  public lastSymb: string;
  constructor(
    public localService: GateManService,
    private gateQueueService: GateQueueService,
    private gate_man_view: GateManViewComponent
  ) {}

  ngOnInit(suppler: Object = {}) {
    this.userFilter = {
      OBJNAME: '',
    };
    this.localService
        .getSheduleList()
        .subscribe(
          (res: any) => this.handleGetSheduleListAnswer(res, suppler),
          (err: any) => this.sendError(err)
        );
  }

  swipe(action, dir) {
    // debugger;
    this.localService._active1Param = '';
    this.localService._active2Param = 'active';
    this.gate_man_view.ngOnInit();
    return;
  }

  private handleGetSheduleListAnswer(ans: any, suppler: Object = {}): void {
    if (ans.length === 0) {
      this.sendError('Очередь пуста');
      this.localService.suppliersQueue = [];
    } else {
      this.sendError();
      this.localService.suppliersQueue = ans;

      if (Object.keys(suppler).length > 0) {
        this.invokeModalView(suppler);
      }
    }
  }

  private sendError(mes = ''): void {
    this.event.emit({
      error: true,
      mes: mes
    });
  }

  private handleClickOnSupplier(sup: Object): void {
    this.areYouSureComponent.open('', 'Этот поставщик точно приехал?', sup['OBJNAME'], 'suppliers', sup);
  }

  handleAreYouSure(event: Object): void {
    if (event['modificator'] === 'suppliers') {
      if (event['value'] === true) {
        this.sendToQueue(event);
      }
    }
  }

  private sendToQueue(supplier: Object): void {
    this.sendError('');

    this.localService
        .sendSuppliersToQueue(supplier['item']['ID_GATE_QUEUE'], supplier['item']['ID_SUPPLER'])
        .subscribe(
          (res: any) => this.handleSendSuppliersToQueueAnswer(res),
          (err: any) => this.sendError(err)
        );
  }

  private handleSendSuppliersToQueueAnswer(ans: Object): void {
    if (ans['error'] === false) {
      this.ngOnInit(ans['data']);
    }
  }

  private invokeModalView(data: Object): void {
    this.infoComponent.showWindow(this.getDataFromList(data));
  }

  // public highlightWord ()

  private getDataFromList(data: Object): Object {
    for (const item of this.localService.suppliersQueue) {
      if (item['ID_GATE_QUEUE'] === data['ID_GATE_QUEUE']) {
        const result: Object = {
          gate: data,
          extData: item
        };

        return result;
      }
    }

    return {};
  }


}
