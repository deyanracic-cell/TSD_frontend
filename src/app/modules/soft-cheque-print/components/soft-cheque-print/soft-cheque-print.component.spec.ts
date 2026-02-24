import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SoftChequePrintComponent } from './soft-cheque-print.component';

describe('SoftChequePrintComponent', () => {
  let component: SoftChequePrintComponent;
  let fixture: ComponentFixture<SoftChequePrintComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SoftChequePrintComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SoftChequePrintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
