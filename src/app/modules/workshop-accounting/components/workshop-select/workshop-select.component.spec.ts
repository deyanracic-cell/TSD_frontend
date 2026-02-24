import { async, ComponentFixture, TestBed } from "@angular/core/testing";

import { WorkshopSelectComponent } from "./workshop-select.component";

describe("WorkshopSelectComponent", () => {
  let component: WorkshopSelectComponent;
  let fixture: ComponentFixture<WorkshopSelectComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [WorkshopSelectComponent],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WorkshopSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
