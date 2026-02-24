import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IshopOrdersPreparingComponent } from './ishop-orders-preparing.component';

describe('IshopOrdersPreparingComponent', () => {
  let component: IshopOrdersPreparingComponent;
  let fixture: ComponentFixture<IshopOrdersPreparingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IshopOrdersPreparingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IshopOrdersPreparingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
