import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { Cashbox } from './cashbox.class';
import { TaskService } from '../../shared/services/task.service';
import { NewTaskTypes } from '../../../models/task-types.model';
import { CashboxService } from '../services/cashbox.service';
import { RequestBlockScreenComponent } from '../../shared/components/request-block-screen/request-block-screen.component';

@Component({
    selector: 'app-cashbox',
    templateUrl: './cashbox.component.html',
    styleUrls: ['./cashbox.component.css']
})
export class CashboxComponent implements OnInit {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    private _taskId:            number;
    _cashboxes:         any;
    private _amount:            number;
    _startButtonStatus: boolean;
    _sortAvailability:  boolean; // доступность сортировки
    private _direction:         number;
    _headerScope:       any;
    private _idx:               number;
    _moveCtrl:          any;
    _keyboard:          boolean;
    _compliteCheck:     boolean;
    btnClass: string;

    constructor(
        private _router: Router,
        private _taskService: TaskService,
        private _cashboxService: CashboxService,
        private _route: ActivatedRoute
    ) {}

    ngOnInit() {
        this._taskId = null;
        this._headerScope = {
            header: 'Проверка касс',
            isMobileBrowser: false,
            successMsg: false     };
        this._amount            = 0;
        this._startButtonStatus = true;
        this._sortAvailability  = true; // доступность сортировки
        this._direction         = 1;
        this._idx               = 0;
        this._keyboard          = false;
        this._cashboxes         = [];
        this._compliteCheck     = false;
        this.btnClass           = '';
        this.getAmountCashboxes();
        this.getExistingTask();
    }

    private handleError(msg: string): void {
        this._headerScope.errorMsg = msg;
        this.btnClass = '';
        this.rbs.finalScreen();
    }

    private getExistingTask(): void {
      this._headerScope.errorMsg = '';
      this.rbs.setDownloadScreen();

      this._taskService
          .getExistingTask(NewTaskTypes.checkCashbox)
          .subscribe(
            (res: any) => {
              if (res.error === false) {
                this.requestHandle(res);
              }
            },
            (err: any) => this.handleError(err)
          );
    }

    private getAmountCashboxes() {
        this.rbs.setDownloadScreen();

        this._cashboxService
            .getAmount()
            .subscribe(
                (res: any) => this.initCashboxes(res.cashbox),
                (err: any) => this.handleError(err)
            );
    };

    private initCashboxes(cashboxList: Array<any>) {
        this._amount = cashboxList.length;

        this._moveCtrl = {
            left: false,
            right: false
        };

        for (let i = 0; i < this._amount; i++) {
            let num: any;
            num = /[а-я,А-Я]+ (\d+)/.exec(cashboxList[i].name)[1];
            this._cashboxes[i] = new Cashbox(false, num, '', null, false, cashboxList[i].code);
        }
        this._cashboxes[0].active = true;
        this.rbs.finalScreen();
    }

    changeWorkingState(cashbox: any, idx: number) {
        if (cashbox.isWorking == null) {
            cashbox.isWorking = false;
            cashbox.state     = true;
        } else if (cashbox.isWorking) {
            cashbox.isWorking = false;
            cashbox.state     = true;
            cashbox.amount    = '';
        } else {
            cashbox.isWorking = true;
            cashbox.state     = false;
        }

        this._sortAvailability = false;
        this.checkState(idx);
    }

    changeStatus() {
        this.btnClass = 'disabled';
        this._headerScope.errorMsg = '';

        this._taskService
            .createTask(NewTaskTypes.checkCashbox)
            .subscribe(
              (res: any) => {
                if (res.error === false) {
                  this.requestHandle(res);
                } else {
                  this._headerScope.errorMsg = res.mes;
                  this.rbs.finalScreen();
                }
                this.btnClass = '';
              },
              (err: any) => this.handleError(err)
            );
    }

    private requestHandle(result: any): void {
        if (result.error === true) {
            this._headerScope._errorMsg = 'Документ не создан на сервере!';
        } else {
            this._startButtonStatus = false;
            this._keyboard = true;
            this._taskId = result.taskid;
        }
        this.rbs.finalScreen();
    }

    private getFilledCashboxesData() {
        const sendData = [];

        for (let j = 0; j < this._amount; j += 1) {
            sendData[j]        = {};
            sendData[j].number = this._cashboxes[j].code;

            if (this._cashboxes[j].isWorking === true) {
                sendData[j].status = 'work';
            } else {
                sendData[j].status = 'not_work';
            }

            if (this._cashboxes[j].amount > 0) {
                sendData[j].clientcount  = this._cashboxes[j].amount;
            } else {
                sendData[j].clientcount  = 0;
            }
        }

        return sendData;
    }

    compliteCheck() {
        this.rbs.setDownloadScreen();

        this._cashboxService
            .update(this._taskId,
                    1,
                    this.getFilledCashboxesData() )
            .subscribe(
                (res: any) => this.handleCompliteCheck(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleCompliteCheck(result: any): void {
        if (result.error === true) {
            this._headerScope.errorMsg = result.mes;
            this.rbs.finalScreen();
        } else {
            this._router.navigate(['menu'], {relativeTo: this._route.root});
        }
    }

    private reversSort() {
        if (this._cashboxes[0].active === true) {
            this._cashboxes[this._amount - 1].active = true;
            this._cashboxes[0].active = false;
            this._direction = -1;
        } else {
            this._cashboxes[this._amount - 1].active = false;
            this._cashboxes[0].active = true;
            this._direction = 1;
        }
    }

    private nextCashbox(cashbox: any) {
        let idx: number = this.getActiveCashbox();
        this._cashboxes[idx].active = false;
        this._cashboxes[idx + this._direction].active = true;

        idx = this.getActiveCashbox();
        this.checkState(idx);
    }

    private prevCashbox() {
        let idx: number = this.getActiveCashbox();
        this._cashboxes[idx].active = false;
        this._cashboxes[idx - this._direction].active = true;

        idx = this.getActiveCashbox();
        this.checkState(idx);
    }

    private getActiveCashbox(): number {
        for (let i = 0; i < this._amount; i++) {
            if (this._cashboxes[i].active === true) {
                return i;
            }
        }
        return null;
    }

    setAmount(amount: number = null) {
        if (amount == null) {
            amount = undefined;
        }

        const idx: number = this.getActiveCashbox();

        if (this._sortAvailability === true) {
            this._sortAvailability = false;
        }

        if (this._cashboxes[idx].isWorking === false && amount !== undefined) {
            this._cashboxes[idx].isWorking = true;
        } else if (this._cashboxes[idx].isWorking === false) {
            this._cashboxes[idx].isWorking = null;
            this._cashboxes[idx].state     = false;
        } else if (this._cashboxes[idx].isWorking == null) {
            this._cashboxes[idx].isWorking = true;
            this._cashboxes[idx].state = true;
        }

        if (this._cashboxes[idx].amount === 0 && this._cashboxes[idx].state === true) {
                this._cashboxes[idx].amount = amount;
                this._cashboxes[idx].state  = true;
        } else  if (amount >= 0 && amount <= 9) {
            if (this._cashboxes[idx].amount !== undefined) {
                    this._cashboxes[idx].amount = '' + amount;
            } else {
                this._cashboxes[idx].amount = amount;
            }
            this._cashboxes[idx].state = true;
        } else {
            this._cashboxes[idx].isWorking = null;
            this._cashboxes[idx].amount    = '';
            this._cashboxes[idx].state     = false;
        }

        this.checkState(idx);
    }

    private checkState(idx: number) {
        if (this._direction === 1) { // from left to right
            if (this._cashboxes[idx].state && (idx > 0 && idx < this._amount - 1)) {
                this._moveCtrl.right = true;
                this._moveCtrl.left = true;
            } else if (!this._cashboxes[idx].state && (idx > 0 && idx < this._amount - 1)) {
                this._moveCtrl.right = false;
                this._moveCtrl.left = true;
            } else if (this._cashboxes[idx].state && idx === 0) {
                this._moveCtrl.right = true;
                this._moveCtrl.left = false;
            } else if (!this._cashboxes[idx].state && idx === this._amount - 1) {
                this._moveCtrl.left = true;
                this._moveCtrl.right = false;
            } else if (!this._cashboxes[idx].state && idx === 0) {
                this._moveCtrl.left = false;
                this._moveCtrl.right = false;
            }
        } else { // from right to left
            if (this._cashboxes[idx].state && (idx > 0 && idx < this._amount - 1)) {
                this._moveCtrl.right = true;
                this._moveCtrl.left = true;
            } else if (!this._cashboxes[idx].state && (idx > 0 && idx < this._amount - 1)) {
                this._moveCtrl.right = false;
                this._moveCtrl.left = true;
            } else if (this._cashboxes[idx].state && idx === this._amount - 1) {
                this._moveCtrl.left = false;
                this._moveCtrl.right = true;
            } else if (!this._cashboxes[idx].state && idx === this._amount - 1) {
                this._moveCtrl.left = false;
                this._moveCtrl.right = false;
            } else if (!this._cashboxes[idx].state && idx === 0) {
                this._moveCtrl.left = true;
                this._moveCtrl.right = false;
            }
        }

        if ( this._cashboxes[idx].state === true && ( ((idx === this._amount - 1) && (this._direction === 1)) ||
            (idx === 0) && (this._direction === -1) ) ) {
            this._keyboard = false;
            this._compliteCheck = true;
            this._moveCtrl.right = false;
        } else {
            this._keyboard = true;
            this._compliteCheck = false;
        }
    }
}
