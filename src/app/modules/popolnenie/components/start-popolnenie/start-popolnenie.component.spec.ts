import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { StartPopolnenieComponent } from './start-popolnenie.component';

describe('StartPopolnenieComponent', () => {
  let component: StartPopolnenieComponent;
  let fixture: ComponentFixture<StartPopolnenieComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ StartPopolnenieComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(StartPopolnenieComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
