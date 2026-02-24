import { Component, Output, EventEmitter } from '@angular/core';

@Component({
    selector: 'picking-problem-modal',
    templateUrl: './picking-problems.component.html'
})
export class PickingProblemModalComponent {

    @Output()
    changeOn = new EventEmitter();

    private wares: any;

    showWindow: boolean;
    private textBtnFooter1: string;
    private textBtnFooter2: string;
    private header: string;

    constructor() {
        this.wares = {};
        this.showWindow = false;
        this.textBtnFooter1 = 'Подтвердить';
        this.textBtnFooter2 = 'Отменить';
        this.header = 'Исключительная ситуация';
    }

    public open(wares: any): void {
        this.wares = wares;
        this.showWindow = true;
    }

    public close(): void {
        this.showWindow = false;
    }

    private confirm(): void {
        this.changeOn.emit({
            value: this.wares
        });
        this.showWindow = false;
    }
}
