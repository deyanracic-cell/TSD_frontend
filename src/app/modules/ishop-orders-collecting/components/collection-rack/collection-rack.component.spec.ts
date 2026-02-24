import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CollectionRackComponent } from './collection-rack.component';

describe('CollectionRackComponent', () => {
  let component: CollectionRackComponent;
  let fixture: ComponentFixture<CollectionRackComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CollectionRackComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CollectionRackComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
