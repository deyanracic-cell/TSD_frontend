import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SoftChequeGenerationEditUnitComponent } from './soft-cheque-generation-edit-unit.component';

describe('SoftChequeGenerationEditUnitComponent', () => {
  let component: SoftChequeGenerationEditUnitComponent;
  let fixture: ComponentFixture<SoftChequeGenerationEditUnitComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SoftChequeGenerationEditUnitComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SoftChequeGenerationEditUnitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
