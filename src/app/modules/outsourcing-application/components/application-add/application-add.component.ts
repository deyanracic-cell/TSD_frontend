import { Component, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { RequestBlockScreenComponent } from "app/modules/shared/components/request-block-screen/request-block-screen.component";
import {
  ApplicationAddData,
  ApplicationTableData,
} from "../../models/outsourcing-application.models";
import { OutsourcingApplicationStoreService } from "../../services/outsourcing-application-store.service";
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from "@angular/forms";
import { SystemMessageService } from "app/modules/shared/services/system-message.service";

const startDateMoreEndDateValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const startDateFormControl = control.get("startDateFormControl");
  const endDateFormControl = control.get("endDateFormControl");

  return startDateFormControl &&
    endDateFormControl &&
    startDateFormControl.value > endDateFormControl.value
    ? { startDateMoreEndDate: true }
    : null;
};
@Component({
  selector: "app-application-add",
  templateUrl: "./application-add.component.html",
  styleUrls: ["./application-add.component.css"],
})
export class OutsourcingApplicationAddComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent;
  tableData: ApplicationTableData[];
  formGroup: FormGroup;
  minDate: Date;
  maxDate: Date;

  constructor(
    private fb: FormBuilder,
    public store: OutsourcingApplicationStoreService,
    private router: Router,
    private sms: SystemMessageService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    if (!this.store.month) {
      this.back();
    }
    this.rbs.setDownloadScreen();
    const currentYear = new Date().getFullYear();
    this.minDate = new Date(currentYear, this.store.month.number, 1);
    this.maxDate = new Date(currentYear, this.store.month.number + 1, 0);
    this.formGroup = this.fb.group(
      {
        typeWorkFormControl: [null, [Validators.required]],
        quantityFormControl: ["", [Validators.required, Validators.min(1)]],
        scheduleFormControl: [null, [Validators.required]],
        endDateFormControl: [{ value: "" }, [Validators.required]],
        startDateFormControl: [
          { value: "", readOnly: true },
          [Validators.required],
        ],
        commentFormControl: [""],
        genderFormControl: [""],
      },
      { validators: startDateMoreEndDateValidator }
    );
    this.rbs.finalScreen();
  }

  public back(): void {
    this.router.navigate(["../"], { relativeTo: this.route });
  }

  submit(event): void {
    if (!this.formGroup.valid) {
      this.sms.systemErrorMessage = this.formGroup.hasError(
        "startDateMoreEndDate"
      )
        ? "Дата окончания должна быть больше даты начала"
        : "Заполните обязательные поля";
    } else {
      this.rbs.setDownloadScreen();
      const fullFormValuesAddState: ApplicationAddData = {
        count: this.formGroup.value.quantityFormControl,
        gender: this.formGroup.value.genderFormControl,
        typeWorkGuid: this.formGroup.value.typeWorkFormControl,
        typeWork: this.store.typeWork.find(
          (i) => i.guid === this.formGroup.value.typeWorkFormControl
        ).name,
        dateStart: this.formGroup.value.startDateFormControl,
        dateEnd: this.formGroup.value.endDateFormControl,
        schedule: this.store.schedule.find(
          (i) => i.guid === this.formGroup.value.scheduleFormControl
        ).name,
        scheduleGuid: this.formGroup.value.scheduleFormControl,
        comment: this.formGroup.value.commentFormControl,
      };
      this.store.newData.push(fullFormValuesAddState);
      this.rbs.finalScreen();
      this.back();
    }
  }
}
