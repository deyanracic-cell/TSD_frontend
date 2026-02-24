import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SoftChequeGenerationComponent } from './soft-cheque-generation.component';

describe('SoftChequeGenerationComponent', () => {
  let component: SoftChequeGenerationComponent;
  let fixture: ComponentFixture<SoftChequeGenerationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SoftChequeGenerationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SoftChequeGenerationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
