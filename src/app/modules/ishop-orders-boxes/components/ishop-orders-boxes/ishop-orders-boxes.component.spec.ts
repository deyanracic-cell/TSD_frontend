import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IshopOrdersBoxesComponent } from './ishop-orders-boxes.component';

describe('IshopOrdersBoxesComponent', () => {
  let component: IshopOrdersBoxesComponent;
  let fixture: ComponentFixture<IshopOrdersBoxesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IshopOrdersBoxesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IshopOrdersBoxesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
