import { Component, OnInit } from '@angular/core';
import { ReplenishmentService } from '../../services/replenishment.service';
import { ReplenishmentPalletService } from '../../services/replenishment-pallet.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { ComponentHandlers } from '../../../../helpers/handlers';
import { DirectionInterface } from '../../models/replenishment.models';
import { finalize } from 'rxjs/operators';
import { ReplenishmentComponent } from '../replenishment/replenishment.component';

@ComponentHandlers()
@Component({
  selector: 'app-replenishment-direction',
  templateUrl: './replenishment-direction.component.html',
  styleUrls: ['./replenishment-direction.component.css']
})
export class ReplenishmentDirectionComponent implements OnInit {

  directions: DirectionInterface[];
  handleMessage: MessageHandler;

  constructor(
    private service: ReplenishmentService,
    private router: Router,
    private route: ActivatedRoute,
    private rbs: RequestBlockScreenService,
    private parent: ReplenishmentComponent,
  ) { }

  ngOnInit() {
    this.rbs.setDownloadScreen();
    this.parent.backButton = null;
    this.service.getDirections()
      .pipe(finalize(() => this.rbs.finalScreen()))
      .subscribe(
        res => {
          this.directions = res['directions'];
          if (this.directions.length === 1) {
            this.pickDirection(this.directions[0]);
          }
        },
        err => this.handleMessage(err),
      );
  }

  pickDirection(direction: DirectionInterface) {
    this.service.direction = direction;
    this.router.navigate(['tasks'], {relativeTo: this.route.parent});
  }
}
