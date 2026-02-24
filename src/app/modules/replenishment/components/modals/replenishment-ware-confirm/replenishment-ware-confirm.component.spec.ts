import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentWareConfirmComponent } from './replenishment-ware-confirm.component';

describe('ReplenishmentWareConfirmComponent', () => {
  let component: ReplenishmentWareConfirmComponent;
  let fixture: ComponentFixture<ReplenishmentWareConfirmComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentWareConfirmComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentWareConfirmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
