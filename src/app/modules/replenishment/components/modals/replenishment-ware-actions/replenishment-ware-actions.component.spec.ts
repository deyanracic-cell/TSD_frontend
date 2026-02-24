import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentWareActionsComponent } from './replenishment-ware-actions.component';

describe('ReplenishmentWareActionsComponent', () => {
  let component: ReplenishmentWareActionsComponent;
  let fixture: ComponentFixture<ReplenishmentWareActionsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentWareActionsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentWareActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
