import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IshopZoneElementFormComponent } from './ishop-zone-element-form.component';

describe('IshopZoneElementFormComponent', () => {
  let component: IshopZoneElementFormComponent;
  let fixture: ComponentFixture<IshopZoneElementFormComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IshopZoneElementFormComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IshopZoneElementFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
