import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WarehouseRequirementsListComponent } from './warehouse-requirements-list.component';

describe('warehouseRequirementsListComponent', () => {

  let component: WarehouseRequirementsListComponent;
  let fixture: ComponentFixture<WarehouseRequirementsListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WarehouseRequirementsListComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WarehouseRequirementsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
