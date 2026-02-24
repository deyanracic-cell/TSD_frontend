import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SystemMessageService } from '../../services/system-message.service';

interface ZoneElementForm {
  name: string;
  code: string;
}

@Component({
  selector: 'app-ishop-zone-element-form',
  templateUrl: './ishop-zone-element-form.component.html',
  styleUrls: ['./ishop-zone-element-form.component.css']
})
export class IshopZoneElementFormComponent implements OnInit, OnDestroy {

  @Input() header = 'Элемент в зоне';
  @Input() buttonLabel = 'Подтвердить';
  @Input() submitter$: (form: ZoneElementForm) => Observable<any>;
  @Output() submitForm = new EventEmitter<ZoneElementForm>();
  @Input() model: any;
  formGroup: FormGroup;
  destroy$ = new Subject();

  constructor(
    private fb: FormBuilder,
    private messenger: SystemMessageService,
  ) { }

  ngOnInit() {
    this.formGroup = this.fb.group({
      id: [''],
      name: ['', [Validators.required]],
      code: ['', [Validators.required]],
    });
    if (this.model) {
      this.formGroup.reset(this.model);
    }
    this.formGroup.get('name').valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => this.formGroup.get('code').setValue(value));
    this.submitForm.pipe(takeUntil(this.destroy$)).subscribe(() => this.formGroup.reset());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
  }

  submit(event): void {
    if (this.formGroup.valid) {
      if (this.submitter$) {
        this.submitter$(this.formGroup.value)
          .pipe(takeUntil(this.destroy$))
          .subscribe(
            () => this.submitForm.emit(this.formGroup.value),
            err => this.messenger.systemErrorMessage = err.message || err.mes || err
          );
      } else {
        this.submitForm.emit(this.formGroup.value);
      }
    }
  }
}
