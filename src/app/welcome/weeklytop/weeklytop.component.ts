import { Component, HostListener, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-weeklytop',
  templateUrl: './weeklytop.component.html',
  styleUrls: ['./weeklytop.component.css']
})
export class WeeklytopComponent implements OnInit {
  allProducts = [
    {
      image: 'assets/Rest Cool/Mattress/1/1_1.png',
      name: 'Dual Rest',
      oldPrice: 47998,
      newPrice: 23999
    },
    {
      image: 'assets/Rest Cool/Mattress/2/2_1.png',
      name: 'Back Rest',
      oldPrice: 43998,
      newPrice: 21999
    },
    {
      image: 'assets/Rest Cool/Mattress/3/3_1.png',
      name: 'Cool Rest',
      oldPrice: 51998,
      newPrice: 25999
    },
    {
      image: 'assets/Rest Cool/Mattress/4/4_1.png',
      name: 'Gold Foam',
      oldPrice: 37998,
      newPrice: 18999
    },
    {
      image: 'assets/Rest Cool/Pillows/Fiber Pillows/Fiber_Pillows_1.png',
      name: 'Fiber Pillows',
      oldPrice: 1800,
      newPrice: 900
    },
    {
      image: 'assets/Rest Cool/Pillows/Foam Pillows/Foam_Pillows_1.png',
      name: 'Foam Pillows',
      oldPrice: 1200,
      newPrice: 600
    },
    {
      image: 'assets/Rest Cool/Pillows/Memory Pillows/Memory_Pillows_1.png',
      name: 'Memory Pillows',
      oldPrice: 2400,
      newPrice: 1200
    },
    {
      image: 'assets/Rest Cool/Pillows/Contour Pillows/Contour_Pillows_2.jpg',
      name: 'Contour Pillows',
      oldPrice: 2120,
      newPrice: 1060
    }
  ];

  currentIndex = 0;
  cardsPerView = 3;

  constructor(private route: Router) {}

  ngOnInit() {
    this.updateCardsPerView();
  }

  @HostListener('window:resize')
  onResize() {
    this.updateCardsPerView();
  }

  private updateCardsPerView() {
    const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
    if (width < 576) {
      this.cardsPerView = 1;
    } else if (width < 1200) {
      this.cardsPerView = 2;
    } else {
      this.cardsPerView = 3;
    }

    const maxIndex = Math.max(0, this.allProducts.length - this.cardsPerView);
    if (this.currentIndex > maxIndex) {
      this.currentIndex = maxIndex;
    }
  }

  get visibleProducts() {
    return this.allProducts.slice(this.currentIndex, this.currentIndex + this.cardsPerView);
  }

  nextSlide() {
    if (this.currentIndex + this.cardsPerView < this.allProducts.length) {
      this.currentIndex++;
    }
  }

  prevSlide() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
    }
  }

  onsumbit() {
    this.route.navigate(['/product-list']);
  }
}
