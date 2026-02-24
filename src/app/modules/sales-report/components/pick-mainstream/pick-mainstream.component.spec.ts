import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PickMainstreamComponent } from './pick-mainstream.component';

describe('PickMainstreamComponent', () => {
  let component: PickMainstreamComponent;
  let fixture: ComponentFixture<PickMainstreamComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PickMainstreamComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PickMainstreamComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
