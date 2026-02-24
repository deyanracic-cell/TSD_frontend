import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SoftChequeGenerationEditComponent } from './soft-cheque-generation-edit.component';

describe('SoftChequeGenerationEditComponent', () => {
  let component: SoftChequeGenerationEditComponent;
  let fixture: ComponentFixture<SoftChequeGenerationEditComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SoftChequeGenerationEditComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SoftChequeGenerationEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
