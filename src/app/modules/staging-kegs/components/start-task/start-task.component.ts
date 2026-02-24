import { Component, ViewChild  } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from "../../../shared/services/system-message.service";
import { RestService } from '../../../shared/services/rest.service';
import { finalize, map } from "rxjs/operators";
import { apiService } from "../../service/apiTask.service";
import { documentTask } from "../../interfaces/task.interface";
import { hmsResponseHandler } from "../../../../helpers/hmsHandler";

@Component({
  selector: 'app-start-task',
  templateUrl: './start-task.component.html',
  styleUrls: ['./start-task.component.css']
})
export class StartTaskComponent {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;
  textBtn = {
    startTask: 'Начать выполнение задания',
    backToMenu: 'Вернуться в меню задания'
  }

  constructor(
    public  apiServiceTask: apiService,
    private router: Router,
    private apiService: apiService,
    private route: ActivatedRoute,
    private systemMessageService: SystemMessageService,
    private rest: RestService
  ) {

  }

  private handleError(err: string): void {
    this.systemMessageService.systemErrorMessage = err;
    this.rbs.finalScreen();
  }

  public backToMenu(): void {
    this.router.navigate(['../menu'], { relativeTo: this.route.parent });
  }

  public startNewTask(): void {
    this.rbs.setDownloadScreen();
    this.apiService
      .createTask('CONNECTTAP', this.rest.auth.id)
      .pipe(
        map(hmsResponseHandler),
        finalize(() => this.rbs.finalScreen())
      )
      .subscribe(
        (res: documentTask) => {
            this.apiServiceTask.taskInfo = res.data
            this.systemMessageService.systemSuccessMessage = "Задание успешно создано";
            this.router.navigate(['./scanner'], { relativeTo: this.route.parent});
        },
        (err: any) => this.handleError(err.message || err || err.mes)
      );
  }
}
