import { Component, ViewChild, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { SystemMessageService } from '../../shared/services/system-message.service';

import { LaborerService } from '../services/laborer.service';
import { TaskService } from '../../../modules/shared/services/task.service';
import { RequestBlockScreenComponent } from '../../../modules/shared/components/request-block-screen/request-block-screen.component';
import { MenuService } from '../../shared/services/menu.service';

@Component({
    selector: 'app-laborer',
    templateUrl: './laborer.component.html'
})
export class LaborerComponent implements OnInit {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    constructor(
        private router: Router,
        private route: ActivatedRoute,
        private laborerService: LaborerService,
        private sysMsgService: SystemMessageService,
        private menuService: MenuService
    ) {}

    ngOnInit(): void {
        this.laborerService.typecode = this.menuService.lastTypecode.toLowerCase();
        this.getExistingTask(this.laborerService.typecode);
    }

    /**
     * Метод проверяет, существует ли уже задание определенного тасктайпа.
     * @param {string} typecode
     */
    protected getExistingTask(typecode: string): void {
        this.rbs.setDownloadScreen();

        this.getActiveDocument();
    }

    private getActiveDocument(): void {
        this.laborerService
            .getActiveDocument()
            .subscribe(
                (res: any) => this.handleGetExistingTaskAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleGetExistingTaskAnswer(ans: Object): void {
        if (!this.sysMsgService.isError(ans)) {
            this.handleGoodAnswer(ans);
        } else {
            this.handleError(ans['mes']);
        }
    }

    private handleGoodAnswer(ans: Object): void {
        const num = ans['number'];

        if (num !== null) {
            this.laborerService.documentNumber = ans['number'];
            this.router.navigate(['scanner'], {relativeTo: this.route.parent});
        } else {
            this.router.navigate(['start'], {relativeTo: this.route.parent});
        }
    }

    private handleError(msg: string): void {
        this.sysMsgService.systemErrorMessage = msg;
        this.rbs.finalScreen();
    }
}
