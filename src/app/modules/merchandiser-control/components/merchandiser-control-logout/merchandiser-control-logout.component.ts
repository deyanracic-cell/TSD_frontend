import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ComponentHandlers } from '../../../../helpers/handlers';
import { LoginService } from '../../../shared/services/login.service';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { finalize } from 'rxjs/operators';

@ComponentHandlers()
@Component({
  selector: 'app-merchandiser-control-logout',
  templateUrl: './merchandiser-control-logout.component.html',
  styleUrls: ['./merchandiser-control-logout.component.css']
})
export class MerchandiserControlLogoutComponent implements OnInit {

  handleMessage: MessageHandler;

  constructor(
    private service: LoginService,
    private router: Router,
    private route: ActivatedRoute,
    private rbs: RequestBlockScreenService,
  ) { }

  ngOnInit() {
  }

  onScan(value) {
    this.handleFind({value: value});
  }

  handleFind(event): void {
    if (event['value']) {
      this.rbs.setDownloadScreen();
      this.service.endSession(event['value'])
        .pipe(finalize(() => this.rbs.finalScreen()))
        .subscribe(
          res => this.router.navigate(['login'], {relativeTo: this.route.root})
            .then(value => value && this.handleMessage('Смена закрыта', 'success')),
          err => this.handleMessage(err)
        );
    }
  }
}
