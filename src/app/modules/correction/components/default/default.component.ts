import {Component, ViewChild, OnInit, Output} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { DefaultService } from '../../../shared/services/default.service';
import { TaskService } from '../../../shared/services/task.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';

@Component({
    selector: 'app-default',
    templateUrl: './default.component.html'
})
export class BaseComponent implements OnInit {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    private _errorMsg = '';

    constructor(
        private router: Router,
        private route: ActivatedRoute,
        private taskService: TaskService,
        private defaultService: DefaultService
    ) {}

    ngOnInit(): void {
        this._errorMsg = '';
        this.defaultService.tasktype = this.router.url === '/mbcorrection' ? 'MBCORRECTION' : 'EBCORRECTION'
        this.getExistingTask(this.defaultService.tasktype);
    }

    private handleError(msg: string): void {
        this._errorMsg = msg;
        this.rbs.finalScreen();
    }

    /**
     * Метод проверяет, существует ли уже задание определенного тасктайпа.
     * @param {string} tasktype - тип задания из TaskTypes
     */
    protected getExistingTask(tasktype: string): void {
        this.rbs.setDownloadScreen();

        this.taskService
            .getExistingTask(tasktype)
            .subscribe(
                (res: any) => this.handleGetExistingTaskAnswer(res, tasktype),
                (err: any) => this.handleError(err)
            );
    }

    private handleGetExistingTaskAnswer(ans: Object, tasktype: string): void {
        if (ans['error'] === false) {
            this.taskService.createTime = ans["createtime"];
            this.taskService.endTime = ans["endtime"];
            this.taskService.taskid = ans['taskid'];
            this.taskService.site = ans['site'];
            this.taskService.tasknumber = ans['tasknumber'];
            this.defaultService.tasktype = tasktype;
          // ------------------------------------------------------------------------------------------------
          // При создании задачи создаётся ещё пустой массив в котором должно быть название места и её штрих-код
          // Если пользователь не задал место и пытается при помощи бага сразу перейти на
          // страницу сканирования товара то ему это не удастся
          // Его будут постоянно перенаправлять на страницу ввода ШК местоположения
          if (this.taskService.site.barcode == null || !ans["site"]["name"] || !ans["site"]["barcode"]) {
            // это нужно для задания "Корректировка минусовых остатков, ошика при установке местоположения"
            // if (this.taskService.site.barcode == null) {
            this.router.navigate(['site'], {relativeTo: this.route.parent});
            // ---------------------------------------------------------------------------------------------------
                this.router.navigate(['site'], {relativeTo: this.route.parent});
            } else {
                if (this.defaultService.tasktype === 'PROMOCHECK') {
                    this.router.navigate(['scanner-check'], {relativeTo: this.route.parent});
                } else {
                    this.router.navigate(['scanner'], {relativeTo: this.route.parent});
                }
            }
        } else {
            this.router.navigate(['start'], {relativeTo: this.route.parent});
        }
    }

    protected initComponent(textStartBtn: string): void {
      this.defaultService.textStartBtn = textStartBtn;
    }
}
