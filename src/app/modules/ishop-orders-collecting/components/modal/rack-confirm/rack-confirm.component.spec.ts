import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RackConfirmComponent } from './rack-confirm.component';

describe('RackConfirmComponent', () => {
  let component: RackConfirmComponent;
  let fixture: ComponentFixture<RackConfirmComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RackConfirmComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RackConfirmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
