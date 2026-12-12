import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-newproducts',
  templateUrl: './newproducts.component.html',
  styleUrls: ['./newproducts.component.css']
})
export class NewproductsComponent {
constructor(private route:Router) {}
  products = [
    {
      image: 'assets/Rest Cool/Pillows/Foam Pillows/Foam_Pillows_2.png',
      name: 'Foam Pillows',
      subtitle: 'Pillows',
      mrp: 1200,
      price: 600
    },
    {
      image: 'assets/Rest Cool/Pillows/Fiber Pillows/Fiber_Pillows_1.png',
      name: 'Fiber Pillows',
      subtitle: 'Pillows',
      mrp: 1800,
      price: 900
    },
    {
      image: 'assets/Rest Cool/Pillows/Memory Pillows/Memory_Pillows_2.png',
      name: 'Memory Pillows',
      subtitle: 'Pillows',
      mrp: 2400,
      price: 1200
    },
    {
      image: 'assets/Rest Cool/Pillows/Contour Pillows/Contour_Pillows_2.jpg',
      name: 'Contour Pillows',
      subtitle: 'Pillows',
      mrp: 2120,
      price: 1060
    },
    {
      image: 'assets/Rest Cool/Mattress/2/2_5.png',
      name: 'Cool Rest',
      subtitle: 'Mattress',
      mrp: 51998,
      price: 25999
    },
    {
      image: 'assets/Rest Cool/Mattress/3/3_1.png',
      name: 'Dual Rest',
      subtitle: 'Mattress',
      mrp: 47998,
      price: 23999
    },
    {
      image: 'assets/Rest Cool/Mattress/4/4_4.png',
      name: 'Gold Foam',
      subtitle: 'Mattress',
      mrp: 37998,
      price: 18999
    },
    {
      image: 'assets/Rest Cool/Mattress/1/1_4.png',
      name: 'Back Rest',
      subtitle: 'Mattress',
      mrp: 43998,
      price: 21999
    }
  ];

  onsubmit(){
    this.route.navigate(['/product-list']);
  }
}
