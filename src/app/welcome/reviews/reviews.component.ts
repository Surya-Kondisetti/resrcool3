import { Component } from '@angular/core';

interface Review {
  name: string;
  message: string;
  images: string[];  // Added images array
  rating?: string;
  stars?: string;
}

@Component({
  selector: 'app-reviews',
  templateUrl: './reviews.component.html',
  styleUrls: ['./reviews.component.css']
})
export class ReviewsComponent {
  stars = [5, 4, 3, 2, 1];

  starCounts: { [key: string]: number } = {
    '5': 50,
    '4': 25,
    '3': 3,
    '2': 0,
    '1': 0
  };

  reviews: Review[] = [
    {
      name: 'Priya Sharma',
      rating: '5.0',
      stars: '★ ★ ★ ★ ★',
      message: 'Best mattress ever! Cooling technology works perfectly for hot summers in India. Delivery was fast and setup easy.',
      images: [
        '../../../assets/Rest Cool/Mattress/1/1_1.png',
        '../../../assets/Rest Cool/Mattress/1/1_2.png',
        '../../../assets/Rest Cool/Mattress/1/1_3.png',
        '../../../assets/Rest Cool/Mattress/1/1_4.png'
      ]
    },
    {
      name: 'Rahul Patel',
      message: 'Sofa quality is premium. Comfortable for family use and looks great in living room.',
      images: [
        '../../../assets/Rest Cool/Mattress/2/2_1.png',
        '../../../assets/Rest Cool/Mattress/2/2_2.png',
        '../../../assets/Rest Cool/Mattress/2/2_3.png',
        '../../../assets/Rest Cool/Mattress/2/2_4.png'
      ],
      rating: '4.0',
      stars: '★ ★ ★ ★ ',
    },
    {
      name: 'Anjali Reddy',
      message: 'Love the pillows! Soft yet supportive. Perfect combo with their mattress.',
      images: [
        '../../../assets/Rest Cool/Mattress/3/3_1.png',
        '../../../assets/Rest Cool/Mattress/3/3_2.png',
        '../../../assets/Rest Cool/Mattress/3/3_3.png',
        '../../../assets/Rest Cool/Mattress/3/3_4.png'
      ],
      rating: '5.0',
      stars: '★ ★ ★ ★ ★',
    },
    {
      name: 'Amit Kumar',
      message: 'Value for money. Sofa cum bed is sturdy and easy to convert.',
      images: [
        '../../../assets/Rest Cool/Mattress/4/4_1.png',
        '../../../assets/Rest Cool/Mattress/4/4_2.png',
        '../../../assets/Rest Cool/Mattress/4/4_3.png',
        '../../../assets/Rest Cool/Mattress/4/4_4.png'
      ],
      rating: '5.0',
      stars: '★ ★ ★ ★ ★',
    },
    {
      name: 'Sneha Gupta',
      message: 'Mattress trial period helped me decide. No back pain anymore!',
      images: [
        '../../assets/Rest Cool/Pillows/Fiber Pillows/Fiber_Pillows_1.png',
        '../../assets/Rest Cool/Pillows/Fiber Pillows/Fiber_Pillows_2.png',
        '../../assets/Rest Cool/Pillows/Fiber Pillows/Fiber_Pillows_3.png',
        '../../assets/Rest Cool/Pillows/Fiber Pillows/Fiber_Pillows_4.png'
      ],
      rating: '4.0',
      stars: '★ ★ ★ ★',
    },
    {
      name: 'Vikram Singh',
      message: 'Quick delivery to Hyderabad. Packaging was excellent, no damage.',
      images: [
        '../../assets/Rest Cool/Pillows/Foam Pillows/Foam_Pillows_1.png',
        '../../assets/Rest Cool/Pillows/Foam Pillows/Foam_Pillows_2.png',
        '../../assets/Rest Cool/Pillows/Foam Pillows/Foam_Pillows_3.png',
        '../../assets/Rest Cool/Pillows/Foam Pillows/Foam_Pillows_4.png'
      ],
      rating: '4.0',
      stars: '★ ★ ★ ★ ',
    },
    {
      name: 'Pooja Nair',
      message: '5 stars for customer service. Helped choose right firmness level.',
      images: [
        '../../assets/Rest Cool/Pillows/Latex Pillows/Latex_Pillows_1.png',
        '../../assets/Rest Cool/Pillows/Latex Pillows/Latex_Pillows_2.png',
        '../../assets/Rest Cool/Pillows/Latex Pillows/Latex_Pillows_3.png',
        '../../assets/Rest Cool/Pillows/Latex Pillows/Latex_Pillows_4.png'
      ],
      rating: '5.0',
      stars: '★ ★ ★ ★ ★',
    },
    {
      name: 'Rohan Desai',
      message: 'Sofa fabric is durable. Kids jump on it daily, no wear yet.',
      images: [
        '../../assets/Rest Cool/Pillows/Memory Pillows/Memory_Pillows_1.png',
        '../../assets/Rest Cool/Pillows/Memory Pillows/Memory_Pillows_2.png',
        '../../assets/Rest Cool/Pillows/Memory Pillows/Memory_Pillows_3.png',
        '../../assets/Rest Cool/Pillows/Memory Pillows/Memory_Pillows_4.png'
      ],
      rating: '4.0',
      stars: '★ ★ ★ ★ ',
    }
  ];

  currentPage = 1;
  reviewsPerPage = 4;

  getStarPercentage(star: number): number {
    const total = Object.values(this.starCounts).reduce((a, b) => a + b, 0);
    return total ? (this.starCounts[star.toString()] / total) * 100 : 0;
  }

  get paginatedReviews(): Review[] {
    const start = (this.currentPage - 1) * this.reviewsPerPage;
    return this.reviews.slice(start, start + this.reviewsPerPage);
  }

  totalPages(): number {
    return Math.ceil(this.reviews.length / this.reviewsPerPage);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage = page;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages()) {
      this.currentPage++;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }
}
