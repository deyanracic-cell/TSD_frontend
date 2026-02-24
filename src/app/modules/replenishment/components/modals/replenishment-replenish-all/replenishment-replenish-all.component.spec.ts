import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentReplenishAllComponent } from './replenishment-replenish-all.component';

describe('ReplenishmentReplenishAllComponent', () => {
  let component: ReplenishmentReplenishAllComponent;
  let fixture: ComponentFixture<ReplenishmentReplenishAllComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentReplenishAllComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentReplenishAllComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
