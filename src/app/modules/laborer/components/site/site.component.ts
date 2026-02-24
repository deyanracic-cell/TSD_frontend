import { Component, ViewChild, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { TaskService } from '../../../shared/services/task.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { DefaultService } from '../../../shared/services/default.service';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';
import { SystemMessageService } from '../../../shared/services/system-message.service';

@Component({
    selector: 'app-laborer-site',
    templateUrl: './site.component.html'
})
export class LaborerSiteComponent implements OnInit {

    @ViewChild(QueryProgressBarComponent)
    qpb: QueryProgressBarComponent;

    header: string;

    constructor(
        private taskService: TaskService,
        private router: Router,
        private barcodeService: BarcodeService,
        private route: ActivatedRoute,
        private defaultService: DefaultService,
        private sysMsgService: SystemMessageService
    ) { }

    ngOnInit(): void {
        this.header = 'Отсканируйте ШК местоположения';
    }

    private handleError(msg: string): void {
        this.sysMsgService.systemErrorMessage = msg;
        this.qpb.hideBar();
    }

    changeOn(event: any): void {
        this.sysMsgService.clearMessages();
        this.qpb.showBar();

        this.identifyBarcode(event.value);
    }

    onScan(value) {
      this.changeOn({value})
    }

    private identifyBarcode(barcode: string): void {
        this.barcodeService
            .identifyBarcode(barcode)
            .subscribe(
                (res: any) => this.handleIdentifyBarcodeAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleIdentifyBarcodeAnswer(ans: Object): void {
        if (!this.sysMsgService.isError(ans) && ans['barcodetype'] === NewBarcodeTypes.site) {
            this.setMp(ans['barcode']);
        } else {
            this.sysMsgService.systemErrorMessage = 'Неверный тип штрихкода';
            this.qpb.hideBar();
        }
    }

    private setMp(mp: string): void {
        this.taskService
            .setMp(mp, this.taskService.taskid)
            .subscribe(
                (res: any) => this.handleSetMpAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleSetMpAnswer(ans: Object): void {
        if (!this.sysMsgService.isError(ans)) {
            this.taskService.name = ans['data'].sitename;
            this.taskService.barcode = ans['barcode'];
            this.router.navigate(['scanner'], {relativeTo: this.route.parent});
        } else {
            this.sysMsgService.systemErrorMessage = ans['mes'];
            this.qpb.hideBar();
        }
    }
}
