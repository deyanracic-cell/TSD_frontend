import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { LaborerService } from '../../services/laborer.service';
import {FilterScanedListWaresService} from "../../../shared/services/filter-scanned-list-wares.service";

@Component({
    selector: 'app-laborer-list',
    templateUrl: './list.component.html'
})
export class LaborerListComponent implements OnInit {

    @ViewChild(AreYouSureComponent)
    areYouSureModalComponent: AreYouSureComponent;

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    constructor(
        private router: Router,
        private route: ActivatedRoute,
        private sysMsgService: SystemMessageService,
        public laborerService: LaborerService,
        private filterListWares: FilterScanedListWaresService,
    ) {}

    public ngOnInit(): void {
        if (this.laborerService.waresList.length === 0) {
            this.getList();
        } else {
          this.laborerService.waresList = this.filterListWares.filterDataList(
            this.laborerService.waresList, this.filterListWares.waresCodesList)
        }
    }

    private clearMsg(): void {
        this.sysMsgService.clearMessages();
        this.rbs.finalScreen();
    }

    private getList(): void {
        this.rbs.setDownloadScreen();

        this.laborerService
            .getDocument()
            .subscribe(
                (res: any) => this.handleGetListAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleGetListAnswer(ans: Object): void {
        if (!this.sysMsgService.isError(ans)) {
            this.laborerService.waresList = ans['rows'];
              if (this.filterListWares.waresCodesList.length === 0) {
                this.laborerService.waresList.forEach(data => {
                  this.filterListWares.addCodeToList(data['wares'].code)
                })
              } else {
                this.laborerService.waresList = this.filterListWares.filterDataList(
                  this.laborerService.waresList, this.filterListWares.waresCodesList)
              }
            this.sysMsgService.clearMessages();
            this.rbs.finalScreen();
        }
    }

    private handleError(msg: string): void {
        this.sysMsgService.systemErrorMessage = msg;
        this.rbs.finalScreen();
    }

    goToScan(): void {
        this.router.navigate(['scanner'], { relativeTo: this.route.parent});
    }

    tryToRemoveWaresFromDocument(wares: Object): void {
        this.clearMsg();
        this.areYouSureModalComponent.open(
            '',
            'Вы уверены, что хотите удалить данную позицию из списка?',
            wares['wares']['name'],
            'removeFromTask',
            wares );
    }

    tryToCompleteTask(): void {
        this.clearMsg();
        this.areYouSureModalComponent.open('', 'Вы уверены, что хотите завершить задание?', '', 'completeTask');
    }

    changeOn(event: Object): void {
        if (event['value'] === true) {
            if (event['modificator'] === 'removeFromTask') {
                this.removeFromDocument(event['item']);
            } else if (event['modificator'] === 'completeTask') {
                this.completeTask();
            }
        }
    }

    private removeFromDocument(wares: Object): void {
        this.sysMsgService.clearMessages();
        this.rbs.setDownloadScreen();

        this.laborerService
            .removeWaresDocumentLine(wares['wares']['barcode'].toString())
            .subscribe(
                (res: any) => this.handleRemoveWaresDocumentLineAnswer(res, wares),
                (err: any) => this.handleError(err)
            );
    }

    private handleRemoveWaresDocumentLineAnswer(ans: Object, wares: Object): void {
        if (!this.sysMsgService.isError(ans)) {
            this.filterListWares.delCodeWare(wares['wares'].code)
            this.sysMsgService.systemSuccessMessage = 'Позиция ' + wares['name'] + ' была удалена из списка';
            this.getList();
        } else {
          this.rbs.finalScreen()
        }
    }

    private completeTask(): void {
        this.sysMsgService.clearMessages();
        this.rbs.setDownloadScreen();

        this.laborerService
            .changeDocumentStatus(1)
            .subscribe(
                (res: any) => this.handleChangeDocumentStatusAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleChangeDocumentStatusAnswer(ans: Object): void {
        if (!this.sysMsgService.isError(ans)) {
            this.sysMsgService.clearMessages();
            this.filterListWares.waresCodesList = []
            this.router.navigate(['menu'], {relativeTo: this.route.root});
        }
    }
}
