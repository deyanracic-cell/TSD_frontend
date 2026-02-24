import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReplenishmentDirectionComponent } from './replenishment-direction.component';

describe('ReplenishmentDirectionComponent', () => {
  let component: ReplenishmentDirectionComponent;
  let fixture: ComponentFixture<ReplenishmentDirectionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReplenishmentDirectionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReplenishmentDirectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
