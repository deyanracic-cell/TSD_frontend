import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CollectionRoutingComponent } from './collection-routing.component';

describe('CollectionRoutingComponent', () => {
  let component: CollectionRoutingComponent;
  let fixture: ComponentFixture<CollectionRoutingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CollectionRoutingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CollectionRoutingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
