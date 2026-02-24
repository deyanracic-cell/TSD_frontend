import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SegmentDinamicsComponent } from './segment-dinamics.component';

describe('SegmentDinamicsComponent', () => {
  let component: SegmentDinamicsComponent;
  let fixture: ComponentFixture<SegmentDinamicsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SegmentDinamicsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SegmentDinamicsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
