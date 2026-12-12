import { Component } from '@angular/core';
import { Faq } from '../models/faq';

@Component({
  selector: 'app-aboutus',
  templateUrl: './aboutus.component.html',
  styleUrls: ['./aboutus.component.css']
})

export class AboutusComponent {
  faqs: Faq[] = [
    { question: 'Question 1', answer: 'The answer to question 1', open: false },
    { question: 'Question 2', answer: 'The answer to question 2', open: false },
    { question: 'Question 3', answer: 'The answer to question 3', open: false },
    { question: 'Can I preview a furniture in realtime in new space', answer: 'Yes, using AR feature...', open: false },
    { question: 'Question 5', answer: 'The answer to the question', open: true },
    { question: 'Question 6', answer: 'The answer to question 6', open: false }
  ];

  toggleFaq(index: number) {
    this.faqs[index].open = !this.faqs[index].open;
  }
}
