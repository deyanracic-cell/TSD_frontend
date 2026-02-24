import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MovementsWaresComponent } from './movements-wares.component';


describe('MovementsWaresComponent', () => {
  let component: MovementsWaresComponent;
  let fixture: ComponentFixture<MovementsWaresComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MovementsWaresComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MovementsWaresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
