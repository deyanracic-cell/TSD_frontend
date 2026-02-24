import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LaborRatingComponent } from './labor-rating.component';

describe('LaborRatingComponent', () => {
  let component: LaborRatingComponent;
  let fixture: ComponentFixture<LaborRatingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ LaborRatingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LaborRatingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
