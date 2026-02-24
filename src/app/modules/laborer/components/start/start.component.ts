import { Component, ViewChild, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { LaborerService } from '../../services/laborer.service';

@Component({
    selector: 'app-default-start',
    templateUrl: './start.component.html'
})
export class LaborerStartComponent implements OnInit {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    textBtn: string;

    constructor(
        private router: Router,
        private route: ActivatedRoute,
        private laborerService: LaborerService,
        private sysMsgService: SystemMessageService
    ) { }

    ngOnInit(): void {
        this.textBtn = 'Начать выполнение задания';
        this.sysMsgService.clearMessages();
    }

    startNewTask(): void {
        this.sysMsgService.clearMessages();
        this.rbs.setDownloadScreen();
        this.laborerService.waresList = [];

        this.createDocument();
    }

    private createDocument(): void {
        this.laborerService
            .createDocument()
            .subscribe(
                (res: any) => this.handleCreateDocumentAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleCreateDocumentAnswer(ans: Object): void {
        if (!this.sysMsgService.isError(ans)) {
            this.laborerService.documentNumber = ans['number'];
            this.router.navigate(['scanner'], {relativeTo: this.route.parent});
        } else {
            this.handleError(ans['mes']);
        }
    }

    private handleError(msg: string): void {
        this.sysMsgService.systemErrorMessage = msg;
        this.rbs.finalScreen();
    }
}
