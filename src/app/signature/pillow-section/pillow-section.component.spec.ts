import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PillowSectionComponent } from './pillow-section.component';

describe('PillowSectionComponent', () => {
  let component: PillowSectionComponent;
  let fixture: ComponentFixture<PillowSectionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PillowSectionComponent]
    });
    fixture = TestBed.createComponent(PillowSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
