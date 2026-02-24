import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { MatSnackBar } from '@angular/material';

import { GateQueueService } from '../../../shared/services/gate-queue.service';
import { GateQueueModalComponent } from '../gate-queue-modal/gate-queue-modal.component';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';

@Component({
  selector: 'app-gate-queue-list',
  templateUrl: 'gate-queue-list.component.html',
  styleUrls: ['gate-queue-list.component.css'],
  providers: [
    GateQueueService
  ]
})
export class GateQueueListComponent implements OnInit, OnDestroy {

  @ViewChild(GateQueueModalComponent)
  gateQueueModal: GateQueueModalComponent;

  @ViewChild(AreYouSureComponent)
  areYouSureComponent: AreYouSureComponent;

  successMsg: string;
  errorMsg: string;

  private timerId: any;

  gateQueueList: Array<any>;

  constructor(private gateService: GateQueueService,
              private snackbar: MatSnackBar) {
  }

  ngOnInit() {
    this.clearMsg();
    this.getGateStatus();

    this.timerId = setInterval (
      () => {
        this.getGateStatus();
      },
      10000
    );
  }

  ngOnDestroy(): void {
    clearInterval(this.timerId);
  }

  private clearMsg(): void {
    this.successMsg = '';
    this.errorMsg = '';
  }

  private openSnackBar(msg: string): void {
    this.snackbar.open(msg, '', {
      duration: 3000
    });
  }


  handleAreYouSure(event: any): void {
    if (event['value'] === true) {
      this.setGate(event.modificator, 9);
    }
  }

  getGateStatus(): void {
    this.clearMsg();

    this.gateService
        .getGatesStatus()
        .subscribe(
          (res: any) => this.handleAnswer(res),
          (err: any) => this.errorMsg = err
        );
  }

  private handleAnswer(answer: any): void {
    if( Array.isArray(answer) ) {
      this.gateQueueList = answer.sort(this.sortArray);
    } else {
      this.errorMsg = 'Вернулся не список';
    }
  }

  private sortArray(a, b) {
    return a['NAMEZONE'] > b['NAMEZONE'] ? 1 : 0;
  }

  handleWarnBtn(event: any): void {
    this.setQueue(event.gate, event.status);
  }

  private gateSwitcher(gate: any): void {
    let status: number;
    this.clearMsg();

    if (gate['STATUS'] === 2 || gate['STATUS'] === 4 || gate['STATUS'] === 0) {
      this.areYouSureComponent.open('', 'Вы уверены, что хотите закрыть ' + gate['NAMEZONE'] + ' ворота?', '', gate);
    } else if (gate['STATUS'] === 3) {
      this.errorMsg = 'Измените статус ворот с погрузки перед их отключением';
    } else if (gate['STATUS'] === 9) {
      this.setGate(gate, 0);
    }
  }

  private setGate(gate: any, status: number): void {
    this.gateService
        .setGatesStatus(gate, status)
        .subscribe(
          (res: any) => this.handleAnswerGateSwitcher(res),
          (err: any) => this.errorMsg = err
        );
  }

  private handleAnswerGateSwitcher(ans: any): void {
    if (ans.Error === true) {
      this.errorMsg = ans.Mes;
    } else {
      this.successMsg = ans.Mes;
      this.getGateStatus();
    }
  }

  private queueSwitcher(gate: any): void {
    let status: number;
    this.clearMsg();

    if (gate['STATUS'] === 2) { // назначено
      this.gateQueueModal.showWindow(gate);
    } else if (gate['STATUS'] === 3) { // свободны
      status = 4; // свободны
      this.setQueue(gate, status);
    }
  }

  private setQueue(gate: any, status: any): void {
    this.gateService
        .setQueue(gate, status)
        .subscribe(
          (res: any) => this.handleAnswerQueueSwitcher(res, gate),
          (err: any) => this.errorMsg = err
        );
  }

  private handleAnswerQueueSwitcher(ans: any, gate: any): void {
    if (ans.Error === true) {
      this.errorMsg = ans.mes;
    } else {
      // this.openSnackBar('Статус ворот ' + gate['NAMEZONE'] + ' изменен');
      this.getGateStatus();
    }
  }
}
