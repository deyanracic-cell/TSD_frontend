import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IshopZoneManagementRacksComponent } from './ishop-zone-management-racks.component';

describe('IshopZoneManagementRacksComponent', () => {
  let component: IshopZoneManagementRacksComponent;
  let fixture: ComponentFixture<IshopZoneManagementRacksComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IshopZoneManagementRacksComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IshopZoneManagementRacksComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
