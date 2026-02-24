import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ReplenishmentService } from '../../services/replenishment.service';
import { Location } from '@angular/common';
import { SystemMessageService } from '../../../shared/services/system-message.service';
import { ActivatedRoute, Router } from '@angular/router';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';

@Component({
  selector: 'app-replenishment',
  templateUrl: './replenishment.component.html',
  styleUrls: ['./replenishment.component.css']
})
export class ReplenishmentComponent implements OnInit {

  private _header: string|null;
  private _backButton: boolean|string;
  get header() {
    return this._header;
  }
  set header(value: string|null) {
    if (value) {
      this._header = value;
      this.changeDetectorRef.detectChanges();
    }
  }
  get backButton() {
    return this._backButton || typeof this._backButton === 'string';
  }
  set backButton(value: boolean|string) {
    this._backButton = value;
    this.changeDetectorRef.detectChanges();
  }

  constructor(
    private systemMessageService: SystemMessageService,
    public localService: ReplenishmentService,
    private location: Location,
    private changeDetectorRef: ChangeDetectorRef,
    public router: Router,
    public route: ActivatedRoute,
    public rbs: RequestBlockScreenService
  ) {
    if (!Object.keys(this.localService.auth).some(key => key === 'isMerch')) {
      // this.router.navigate(['login'], {relativeTo: this.route.root});
    }
  }

  ngOnInit() {}

  back(): void {
    if (typeof this._backButton === 'string') {
      this.router.navigate(['replenishment' + this._backButton], {relativeTo: this.route.root});
    }
  }

  handleError(message, type: MessageType = 'warn'): void {
    switch (type) {
      case 'warn':
        this.systemMessageService.systemErrorMessage = message;
        break;
      case 'info':
        this.systemMessageService.systemInfoMessage = message;
        break;
      case 'success':
        this.systemMessageService.systemSuccessMessage = message;
        break;
      default:
        break;
    }
    this.rbs.finalScreen();
  }
}
