import { Component, OnInit, ViewChild } from '@angular/core';
import { CouponValidationService } from '../../services/coupon-validation.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar, MatVerticalStepper, MatDialog } from '@angular/material';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Confirmation } from '../../interfaces/confirmation';
import { CouponValidationAltComponent } from '../modal/coupon-validation-alt/coupon-validation-alt.component';
import { ComponentHandlers, ResponseHandle } from '../../../../helpers/handlers';

@ComponentHandlers()
@Component({
  selector: 'app-coupon-validation',
  templateUrl: './coupon-validation.component.html',
  styleUrls: ['./coupon-validation.component.css']
})
export class CouponValidationComponent implements OnInit {

  validatorsGroup: Array<FormGroup>;
  confirmation: Confirmation;
  confirmation_code: string;
  resultMessage: string | null;
  showSMSProblem: boolean;

  handleMessage: MessageHandler;

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild('stepper')
  stepper: MatVerticalStepper;

  constructor(
    public localService: CouponValidationService,
    public dialog: MatDialog,
    private _router: Router,
    private _route: ActivatedRoute,
    private _formBuilder: FormBuilder
  ) { }

  ngOnInit() {
    this.rbs.setDownloadScreen();
    this.showSMSProblem = false;
    if (!this.localService.user_id) {
      this.handleMessage('Не указан пользователь');
      this.goHome();
    }
    if (!this.localService.shop) {
      this.localService.getShopSettings().subscribe(
        (res: Object) => this.handleGetShopSettings(res),
        (err: any) => this.handleMessage(err)
      );
    }
    this.validatorsGroup = [
      this._formBuilder.group({
        step1Ctrl: ['', Validators.required]
      }),
      this._formBuilder.group({
        step2Ctrl: ['', [Validators.required]]
      })
    ];
    this.rbs.finalScreen();
  }

  private handleGetShopSettings(ans: Object) {
    if (!ans['error']) {
      this.localService.shop = ans['shop'];
    } else {
      this.handleMessage('Не удалось получить настройки магазина');
      this.goHome();
    }
  }

  goHome(): void {
    this._router.navigate(['menu'], {relativeTo: this._route.root})
  }

  onScan(value): void {
    this.changeOn({value: value})
  }

  changeOn(event): void {
    if (this.stepper.selectedIndex === 0) {
      this.handleFind(event);
    } else if (this.stepper.selectedIndex === 1) {
      this.confirmCode(event);
    }
  }

  handleFind(event: Object): void {
    this.rbs.setDownloadScreen();
    this.localService.confirmRequest(event['value']).subscribe(
      (res: Object) => this.handleConfirmRequest(res, event['value']),
      (err: any) => this.handleMessage(err)
    );
  }

  @ResponseHandle()
  private handleConfirmRequest(ans: Object, number: string): void {
    this.rbs.finalScreen();
    this.confirmation = {
      number: number,
      coupon_name: ans['name'],
      email: ans['email']
    };
    this.validatorsGroup[0].setValue({step1Ctrl: true});
    this.stepper.next();
  }

  /*private handleConfirmRequest(ans: Object): void {
    if (ans['error'] && ans['code'] === 9 && ans['details']) {
      this.confirmation = {
        coupon_name: ans['details']['name'],
        email: ans['details']['phone'],
      };
      this.validatorsGroup[0].setValue({step1Ctrl: true});
      this.handleMessage(ans['message']);
      this.stepper.next();
      this.showSMSProblem = true;
      this.altValidation();
    } else if (!ans['error']) {
      this.confirmation = {
        coupon_name: ans['name'],
        phone: ans['phone'],
      };
      this.validatorsGroup[0].setValue({step1Ctrl: true});
      this.rbs.finalScreen();
      this.stepper.next();
      setTimeout(() => {
        this.showSMSProblem = true;
      }, 20000);
    } else {
      this.handleMessage(ans['message']);
    }
  }*/

  onScanConfirm(value): void {
    if (this.stepper.selectedIndex === 1) {
      this.confirmCode({value: value});
    }
  }

  confirmCode(event): void {
    this.resultMessage = null;
    this.rbs.setDownloadScreen();
    this.localService.confirmResult(this.confirmation.number, event['value']).subscribe(
      (res: Object) => this.handleConfirmResult(res),
      (err: any) => this.handleMessage(err),
    );
  }

  @ResponseHandle()
  private handleConfirmResult(ans: Object): void {
    this.validatorsGroup[1].setValue({step2Ctrl: true});
    this.rbs.finalScreen();
    this.stepper.next();
  }

  refresh(): void {
    this.validatorsGroup[0].setValue({step1Ctrl: ''});
    this.validatorsGroup[1].setValue({step2Ctrl: ''});
    this.stepper.selectedIndex = 0;
    this.stepper._steps.last.interacted = false;
    this.resultMessage = null;
    this.showSMSProblem = false;
  }

  altValidation(): void {
    const dialog = this.dialog.open(CouponValidationAltComponent, {
      data: {
        confirmation: this.confirmation
      }
    });
    dialog.afterClosed().subscribe(
      (res: any) => {
        if (res) {
          this.rbs.setDownloadScreen();
          this.localService.confirmResult(this.confirmation.number, null).subscribe(
            (respose: Object) => this.handleConfirmResult(respose),
            (err: any) => this.handleMessage(err)
          );
        }
      }
    );
  }
}
