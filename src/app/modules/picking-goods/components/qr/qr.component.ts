import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { PickingService } from '../../services/picking.service';

import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';

@Component({
    templateUrl: './qr.component.html'
})
export class PickingGoodsQRComponent implements OnDestroy, OnInit {

    @ViewChild(RequestBlockScreenComponent)
    private rbs: RequestBlockScreenComponent;

    header: string;
    errorMsg: string;
    // showBar: boolean;
    showBtn: boolean;
    currentValue: number;
    maxValue: number;

    private listenerCountStatus: any;

    constructor(
        private pickingService: PickingService,
        private router: Router,
        private route: ActivatedRoute,
        private rbsService: RequestBlockScreenService
    ) {}

    ngOnInit(): void {
        this.errorMsg = '';
        this.header = 'Отсканируйте QR-код';
        // this.showBar = false;
        this.showBtn = false;
        this.currentValue = 0;
        this.maxValue = 0;

        this.listenerCountStatus = this.pickingService
            .getCountStatusObs()
            .subscribe(
                (res: number) => this.handleCountStatus(res)
            );
    }

    private handleCountStatus(value: number): void {
        this.currentValue = value;

        if (value === this.maxValue) {
            // this.showBar = false;
            this.rbs.finalScreen();
            this.showBtn = true;
            this.header = '';
        }
    }

    ngOnDestroy() {
        this.listenerCountStatus.unsubscribe();
    }

    handleInput(event: any): void {
        this.handleList(event.value);
    }

    public handleList(qrcode: string): void {
        this.header = 'Идет обработка';
        // this.showBar = true;
        this.rbs.setDownloadScreen();

        const array: Array<Object> = this.pickingService.parseQRCode(qrcode);
        this.maxValue = array.length;

        this.pickingService.createListOrderedGoods(array);
    }

    createOrder(): void {
        this.rbs.setDownloadScreen();

        this.pickingService
            .create()
            .subscribe(
                (res: any) => this.handleCreateOrder(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleCreateOrder(ans: Object): void {
        if (ans['error'] === false) {
            this.pickingService.documentOrder = ans['orderCode'];
            this.router.navigate(['create-route'], {relativeTo: this.route.parent});
        } else {
            this.errorMsg = ans['mes'];
            this.rbs.finalScreen();
        }
    }

    private handleError(err: any): void {
        this.errorMsg = err;
        this.rbs.finalScreen();
    }
}
