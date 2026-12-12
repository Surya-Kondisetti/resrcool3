import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GalleryratingComponent } from './galleryrating.component';

describe('GalleryratingComponent', () => {
  let component: GalleryratingComponent;
  let fixture: ComponentFixture<GalleryratingComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [GalleryratingComponent]
    });
    fixture = TestBed.createComponent(GalleryratingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
