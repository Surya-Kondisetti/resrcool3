import { Component } from '@angular/core';
import { Faq } from 'src/app/models/faq';

@Component({
  selector: 'app-faq',
  templateUrl: './faq.component.html',
  styleUrls: ['./faq.component.css']
})
export class FaqComponent {
  faqs: Faq[] = [
  
    {
      question: 'Do you offer custom-sized mattresses?',
      answer: 'Absolutely! You can order mattresses in custom dimensions to perfectly fit your bed frame.',
      open: false
    },
    {
      question: 'Are your pillows suitable for all sleeping positions?',
      answer: 'Yes, our pillows are ergonomically designed to support side, back, and stomach sleepers comfortably.',
      open: false
    },
    {
      question: 'What is the warranty period for Rest Cool products?',
      answer: 'All our products come with a 10-year limited warranty covering material and manufacturing defects.',
      open: false
    },
    {
      question: 'Do you provide free delivery and installation?',
      answer: 'Yes! We provide free doorstep delivery and professional installation for sofas, beds, and mattresses.',
      open: false
    },
    {
      question: 'How can I clean and maintain my Rest Cool furniture?',
      answer: 'Each product includes a care guide. Generally, we recommend gentle vacuuming and wiping with a damp cloth for long life.',
      open: false
    },
    {
      question: 'Can I return or exchange a product if I’m not satisfied?',
      answer: 'Yes, we offer a 15-day easy return or exchange policy if the product is unused and in original condition.',
      open: false
    }
  ];

  toggleFaq(index: number) {
    this.faqs[index].open = !this.faqs[index].open;
  }
}
