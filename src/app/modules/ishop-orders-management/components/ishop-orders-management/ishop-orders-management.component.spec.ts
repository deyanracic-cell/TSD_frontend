import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IshopOrdersManagementComponent } from './ishop-orders-management.component';

describe('IshopOrdersManagementComponent', () => {
  let component: IshopOrdersManagementComponent;
  let fixture: ComponentFixture<IshopOrdersManagementComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IshopOrdersManagementComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IshopOrdersManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
