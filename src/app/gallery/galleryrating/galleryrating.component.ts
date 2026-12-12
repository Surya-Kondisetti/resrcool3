import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-galleryrating',
  templateUrl: './galleryrating.component.html',
  styleUrls: ['./galleryrating.component.css']
})
export class GalleryratingComponent implements OnInit {
  testimonials = [
    {
      title: 'Outstanding Service!',
      description: 'The team delivered my custom furniture on time and with exceptional quality. The craftsmanship is truly remarkable and exceeded my expectations.',
      author: 'Priya Sharma',
      rating: 1
    },
    {
      title: 'Highly Recommended',
      description: 'I am extremely satisfied with the home renovation work. The attention to detail and professionalism is unmatched. Will definitely hire them again!',
      author: 'Rajesh Kumar',
      rating: 2
    },
    {
      title: 'Great Experience',
      description: 'The interior design work was fantastic. They understood my requirements perfectly and delivered a beautiful and functional space. Worth every penny!',
      author: 'Ananya Patel',
      rating: 0
    },
    {
      title: 'Reliable and Efficient',
      description: 'The team was punctual, professional, and completed the project within the promised timeline. The quality of work is commendable.',
      author: 'Vikram Singh',
      rating: 0
    },
    {
      title: 'Exceeded Expectations',
      description: 'I was impressed by their creativity and dedication. They transformed my living room into a masterpiece. Highly recommend their services!',
      author: 'Meera Nair',
      rating: 0
    },
    {
      title: 'Top-notch Quality',
      description: 'The materials used were of high quality, and the finishing was flawless. The team was also very courteous and accommodating.',
      author: 'Amit Gupta',
      rating: 0
    },
  ];

  averageRating: number = 0;

  ngOnInit() {
    this.assignRandomRatings();
    this.calculateAverageRating();
  }

  assignRandomRatings() {
    this.testimonials.forEach(testimonial => {
      testimonial.rating = Math.random() > 0.5 ? 5 : 4;
    });
  }

  calculateAverageRating() {
    const total = this.testimonials.reduce((sum, testimonial) => sum + testimonial.rating, 0);
    this.averageRating = parseFloat((total / this.testimonials.length).toFixed(1));
  }

  getStars(rating: number): string {
    const fullStar = '★';
    const emptyStar = '☆';
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= rating) {
        stars.push(fullStar);
      } else {
        stars.push(emptyStar);
      }
    }
    return stars.join('');
  }
}
