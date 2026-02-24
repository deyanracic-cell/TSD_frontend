import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentItemComponent } from './replenishment-item.component';

describe('ReplenishmentItemComponent', () => {
  let component: ReplenishmentItemComponent;
  let fixture: ComponentFixture<ReplenishmentItemComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentItemComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
