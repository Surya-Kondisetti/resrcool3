import { Component } from '@angular/core';

@Component({
  selector: 'app-galleryitems',
  templateUrl: './galleryitems.component.html',
  styleUrls: ['./galleryitems.component.css']
})
export class GalleryitemsComponent {
  topRowImages: string[] = [
    'assets/Rest Cool/Pillows/Fiber Pillows/Fiber_Pillows_2.png',
    'assets/Rest Cool/Pillows/Foam Pillows/Foam_Pillows_1.png'
  ];

  bottomRowImages: string[] = [
    'assets/Rest Cool/Mattress/1/1_1.png',
    'assets/Rest Cool/Mattress/2/2_1.png',
    'assets/Rest Cool/Mattress/3/3_1.png'
  ];
}
