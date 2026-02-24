import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RestServiceErrorComponent } from './rest-service-error.component';

describe('RestServiceErrorComponent', () => {
  let component: RestServiceErrorComponent;
  let fixture: ComponentFixture<RestServiceErrorComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RestServiceErrorComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RestServiceErrorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
