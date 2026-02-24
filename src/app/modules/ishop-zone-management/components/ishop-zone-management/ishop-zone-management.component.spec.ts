import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IshopZoneManagementComponent } from './ishop-zone-management.component';

describe('IshopZoneManagementComponent', () => {
  let component: IshopZoneManagementComponent;
  let fixture: ComponentFixture<IshopZoneManagementComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IshopZoneManagementComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IshopZoneManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
