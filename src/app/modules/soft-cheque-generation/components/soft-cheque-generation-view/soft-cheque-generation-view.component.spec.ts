import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SoftChequeGenerationViewComponent } from './soft-cheque-generation-view.component';

describe('SoftChequeGenerationViewComponent', () => {
  let component: SoftChequeGenerationViewComponent;
  let fixture: ComponentFixture<SoftChequeGenerationViewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SoftChequeGenerationViewComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SoftChequeGenerationViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
