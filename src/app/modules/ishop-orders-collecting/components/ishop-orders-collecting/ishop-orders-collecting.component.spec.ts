import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { IshopOrdersCollectingComponent } from './ishop-orders-collecting.component';

describe('IshopOrdersCollectingComponent', () => {
  let component: IshopOrdersCollectingComponent;
  let fixture: ComponentFixture<IshopOrdersCollectingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ IshopOrdersCollectingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(IshopOrdersCollectingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
