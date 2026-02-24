import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SegmentRatingComponent } from './segment-rating.component';

describe('SegmentRatingComponent', () => {
  let component: SegmentRatingComponent;
  let fixture: ComponentFixture<SegmentRatingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SegmentRatingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SegmentRatingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
