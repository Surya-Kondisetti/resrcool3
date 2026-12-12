import { Component } from '@angular/core';

@Component({
  selector: 'app-baritems',
  templateUrl: './baritems.component.html',
  styleUrls: ['./baritems.component.css']
})
export class BaritemsComponent {

  categories = [
    { name: 'Mattress', filterCategory: 'Mattress', image: 'assets/Rest Cool/Mattress/1/1_4.png' },
    { name: 'Sofas', filterCategory: 'Sofa', image: 'assets/Products/2.png' },
    { name: 'Pillows', filterCategory: 'Pillows', image: 'assets/Rest Cool/Pillows/Fiber Pillows/Fiber_Pillows_1.png' }
  ];
}
