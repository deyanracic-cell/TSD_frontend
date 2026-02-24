import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RescanWaresComponent } from './rescan-wares.component';

describe('RescanWaresComponent', () => {
  let component: RescanWaresComponent;
  let fixture: ComponentFixture<RescanWaresComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RescanWaresComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RescanWaresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
