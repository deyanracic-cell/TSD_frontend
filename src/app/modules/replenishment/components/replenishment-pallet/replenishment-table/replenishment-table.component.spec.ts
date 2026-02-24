import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentTableComponent } from './replenishment-table.component';

describe('ReplenishmentTableComponent', () => {
  let component: ReplenishmentTableComponent;
  let fixture: ComponentFixture<ReplenishmentTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
