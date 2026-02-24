import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PopolnenieHeaderComponent } from './popolnenie-header.component';

describe('PopolnenieHeaderComponent', () => {
  let component: PopolnenieHeaderComponent;
  let fixture: ComponentFixture<PopolnenieHeaderComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PopolnenieHeaderComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PopolnenieHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
