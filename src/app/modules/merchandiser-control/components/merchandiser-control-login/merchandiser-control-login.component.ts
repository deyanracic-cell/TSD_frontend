import { Component, OnInit } from '@angular/core';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { ComponentHandlers, RequestHandle } from '../../../../helpers/handlers';
import { ActivatedRoute, Router } from '@angular/router';
import { LoginService } from '../../../shared/services/login.service';
import { finalize } from 'rxjs/operators';

@ComponentHandlers()
@Component({
  selector: 'app-merchandiser-control-login',
  templateUrl: './merchandiser-control-login.component.html',
  styleUrls: ['./merchandiser-control-login.component.css']
})
export class MerchandiserControlLoginComponent implements OnInit {

  handleMessage: MessageHandler;

  constructor(
    private service: LoginService,
    private rbs: RequestBlockScreenService,
    private router: Router,
    private route: ActivatedRoute,
  ) { }

  ngOnInit() {
  }

  onScan(value) {
    this.handleFind({value: value});
  }

  handleFind(event): void {
    this.rbs.setDownloadScreen();
    if (event['value']) {
      this.service.startSession(event['value'])
        .pipe(finalize(() => this.rbs.finalScreen()))
        .subscribe(
          res => this.handlePostMerchandiserControl(res),
          err => this.handleMessage(err)
        );
    }
  }

  @RequestHandle()
  private handlePostMerchandiserControl(ans: Object) {
    this.service.setHMSAuth(ans['result']);
    this.router.navigate(['menu'], {relativeTo: this.route.root});
  }
}
