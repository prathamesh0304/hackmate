import { Question } from './types';

export const QUESTIONS: Question[] = [
  {
    id: 1,
    type: 'MCQ',
    text: "You receive an email from 'IT Support' asking you to urgently click a link to update your password. The sender address is 'support@company-security-update.com'. What is this an example of?",
    options: [
      "Standard Security Protocol",
      "Phishing Attack",
      "DDoS Attack",
      "Ransomware"
    ]
  },
  {
    id: 2,
    type: 'MCQ',
    text: "Which of the following constitutes a 'Strong Password'?",
    options: [
      "Password123",
      "Your birthdate (e.g., 19901225)",
      "A mix of uppercase, lowercase, numbers, and symbols (e.g., K9#m$P2v!)",
      "The name of your pet followed by 1"
    ]
  },
  {
    id: 3,
    type: 'MCQ',
    text: "What is the primary purpose of Two-Factor Authentication (2FA)?",
    options: [
      "To make logging in faster",
      "To add a second layer of security beyond just a password",
      "To allow multiple people to share the same account",
      "To prevent the server from crashing"
    ]
  }
];