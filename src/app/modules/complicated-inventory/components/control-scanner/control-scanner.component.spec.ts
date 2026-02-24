import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ControlScannerComponent } from './control-scanner.component';

describe('ControlScannerComponent', () => {
  let component: ControlScannerComponent;
  let fixture: ComponentFixture<ControlScannerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ControlScannerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ControlScannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
