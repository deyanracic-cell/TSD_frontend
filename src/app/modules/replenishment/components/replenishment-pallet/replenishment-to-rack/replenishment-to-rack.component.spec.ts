import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentToRackComponent } from './replenishment-to-rack.component';

describe('ReplenishmentToRackComponent', () => {
  let component: ReplenishmentToRackComponent;
  let fixture: ComponentFixture<ReplenishmentToRackComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentToRackComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentToRackComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
