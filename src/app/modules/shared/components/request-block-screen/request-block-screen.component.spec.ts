import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RequestBlockScreenComponent } from './request-block-screen.component';

describe('RequestBlockScreenComponent', () => {
  let component: RequestBlockScreenComponent;
  let fixture: ComponentFixture<RequestBlockScreenComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RequestBlockScreenComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RequestBlockScreenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
