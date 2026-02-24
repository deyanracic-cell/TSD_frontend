import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material';
import {InterfaceWare, Unit} from '../../../helpers/soft-cheque-generation.models';
import {SoftChequeGenerationService} from '../../../services/soft-cheque-generation.service';
import {SystemMessageService} from '../../../../shared/services/system-message.service';
import {FormControl, FormGroup, Validators} from '@angular/forms';
import {finalize} from 'rxjs/operators';

@Component({
  selector: 'app-soft-cheque-generation-edit-unit',
  templateUrl: './soft-cheque-generation-edit-unit.component.html',
  styleUrls: ['./soft-cheque-generation-edit-unit.component.css']
})
export class SoftChequeGenerationEditUnitComponent implements OnInit {

  unitsLoading: boolean;
  units: Unit[];
  formControl: FormControl = new FormControl('',
    [
      Validators.required,
      Validators.min(0),
      Validators.max(99)
    ]);
  // unitNames: Array<string> = ['кг', 'шт'];
  /*formModel: {name: string, ratio: number} = {name: 'кг', ratio: 1};
  formGroup = new FormGroup({
    name: new FormControl(this.formModel.name),
    ratio: new FormControl(this.formModel.ratio)
  });*/

  constructor(
    public dialogRef: MatDialogRef<SoftChequeGenerationEditUnitComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {interfaceWare: InterfaceWare}|any,
    private service: SoftChequeGenerationService,
    private systemMessageService: SystemMessageService,
  ) {
    dialogRef.afterOpen().subscribe(() => {
      this.formControl.setValue(this.data.interfaceWare.unit.ratio);
      this.unitsLoading = true;
      this.service.getUnits()
        .pipe(finalize(() => this.unitsLoading = false))
        .subscribe(
          res => this.units = res.result
            .map(unit => new Unit(unit))
            .filter(unit => unit.name === this.data.interfaceWare.unit.name),
          err => this.systemMessageService.systemErrorMessage = err
        );
    });
  }

  ngOnInit() {
  }

  clickUnit(unit: Unit): void {
    this.formControl.setValue(unit.ratio);
    this.dialogRef.close(unit);
  }

  close(): void {
    this.dialogRef.close(new Unit({
      name: this.data.interfaceWare.unit.name,
      ratio: this.formControl.value
    }));
  }
}
