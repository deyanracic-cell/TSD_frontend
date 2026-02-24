import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SimpleInventorySegmentComponent } from './simple-inventory-segment.component';

describe('SimpleInventorySegmentComponent', () => {
  let component: SimpleInventorySegmentComponent;
  let fixture: ComponentFixture<SimpleInventorySegmentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SimpleInventorySegmentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SimpleInventorySegmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
