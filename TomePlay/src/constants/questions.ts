export type Question = {
  prompt: string;
  choices: string[];
  answer: string;
};

export type Topic = {
  name: string;
  questions: Question[];
};

export const topics: Topic[] = [
  {
    name: "Science",
    questions: [
      {
        prompt: "Which planet is closest to the Sun?",
        choices: ["Venus", "Mercury", "Mars", "Earth"],
        answer: "Mercury",
      },
      {
        prompt: "What gas do humans need to breathe?",
        choices: ["Helium", "Hydrogen", "Oxygen", "Neon"],
        answer: "Oxygen",
      },
      {
        prompt: "What is the chemical symbol for gold?",
        choices: ["Ag", "Fe", "Au", "Cu"],
        answer: "Au",
      },
      {
        prompt: "What force keeps planets in orbit?",
        choices: ["Gravity", "Friction", "Pressure", "Magnetism"],
        answer: "Gravity",
      },
      {
        prompt: "Which organ produces insulin?",
        choices: ["Liver", "Heart", "Kidney", "Pancreas"],
        answer: "Pancreas",
      },
      {
        prompt: "What is the atomic number of carbon?",
        choices: ["4", "6", "8", "12"],
        answer: "6",
      },
      {
        prompt: "Which particle has no electric charge?",
        choices: ["Proton", "Electron", "Neutron", "Positron"],
        answer: "Neutron",
      },
    ],
  },
  {
    name: "Geography",
    questions: [
      {
        prompt: "Which country is directly north of the USA?",
        choices: ["Mexico", "Canada", "Brazil", "Peru"],
        answer: "Canada",
      },
      {
        prompt: "What is the largest ocean?",
        choices: ["Atlantic", "Indian", "Pacific", "Arctic"],
        answer: "Pacific",
      },
      {
        prompt: "What is the capital of France?",
        choices: ["Rome", "Madrid", "London", "Paris"],
        answer: "Paris",
      },
      {
        prompt: "Which country contains Mount Fuji?",
        choices: ["China", "Japan", "India", "Thailand"],
        answer: "Japan",
      },
      {
        prompt: "What is the capital of Australia?",
        choices: ["Sydney", "Melbourne", "Canberra", "Perth"],
        answer: "Canberra",
      },
      {
        prompt: "Which country has the city of Reykjavik?",
        choices: ["Norway", "Iceland", "Finland", "Sweden"],
        answer: "Iceland",
      },
      {
        prompt: "Which strait separates Europe and Africa near Spain?",
        choices: ["Bering", "Hormuz", "Malacca", "Gibraltar"],
        answer: "Gibraltar",
      },
    ],
  },
  {
    name: "Mathematics",
    questions: [
      {
        prompt: "What is 7 × 8?",
        choices: ["48", "54", "56", "64"],
        answer: "56",
      },
      {
        prompt: "What is the square root of 81?",
        choices: ["7", "9", "8", "11"],
        answer: "9",
      },
      {
        prompt: "How many degrees are in a triangle?",
        choices: ["90", "270", "360", "180"],
        answer: "180",
      },
      {
        prompt: "What is 15% of 200?",
        choices: ["30", "25", "20", "35"],
        answer: "30",
      },
      {
        prompt: "Solve: 3x + 5 = 20",
        choices: ["3", "4", "5", "6"],
        answer: "5",
      },
      {
        prompt: "What is the derivative of x²?",
        choices: ["x", "2x", "x³", "2"],
        answer: "2x",
      },
      {
        prompt: "What is log₂(32)?",
        choices: ["4", "6", "8", "5"],
        answer: "5",
      },
    ],
  },
  {
    name: "Technology",
    questions: [
      {
        prompt: "What does CPU stand for?",
        choices: [
          "Central Processing Unit",
          "Computer Power Unit",
          "Central Program Utility",
          "Core Processing User",
        ],
        answer: "Central Processing Unit",
      },
      {
        prompt: "Which digits are used in binary?",
        choices: ["1 and 2", "0 and 2", "0 and 1", "2 and 3"],
        answer: "0 and 1",
      },
      {
        prompt: "Which language structures web pages?",
        choices: ["SQL", "HTML", "Python", "Java"],
        answer: "HTML",
      },
      {
        prompt: "Which component usually renders game graphics?",
        choices: ["SSD", "RAM", "CPU fan", "GPU"],
        answer: "GPU",
      },
      {
        prompt: "Which protocol provides encrypted web connections?",
        choices: ["HTTP", "FTP", "HTTPS", "DNS"],
        answer: "HTTPS",
      },
      {
        prompt: "Which SQL command retrieves records?",
        choices: ["UPDATE", "SELECT", "INSERT", "DELETE"],
        answer: "SELECT",
      },
      {
        prompt: "What is binary 1010 in decimal?",
        choices: ["8", "12", "14", "10"],
        answer: "10",
      },
    ],
  },
  {
    name: "General Knowledge",
    questions: [
      {
        prompt: "How many days are in a leap year?",
        choices: ["364", "366", "365", "367"],
        answer: "366",
      },
      {
        prompt: "How many squares are on a chessboard?",
        choices: ["48", "72", "64", "100"],
        answer: "64",
      },
      {
        prompt: "Which instrument usually has 88 keys?",
        choices: ["Piano", "Guitar", "Violin", "Trumpet"],
        answer: "Piano",
      },
      {
        prompt: "Who wrote Romeo and Juliet?",
        choices: [
          "Charles Dickens",
          "J.R.R. Tolkien",
          "Mark Twain",
          "William Shakespeare",
        ],
        answer: "William Shakespeare",
      },
      {
        prompt: "How many rings are on the Olympic symbol?",
        choices: ["4", "5", "6", "7"],
        answer: "5",
      },
      {
        prompt: "Which artist painted the Mona Lisa?",
        choices: ["Michelangelo", "Picasso", "Leonardo da Vinci", "Van Gogh"],
        answer: "Leonardo da Vinci",
      },
      {
        prompt: "In which year did humans first land on the Moon?",
        choices: ["1965", "1972", "1959", "1969"],
        answer: "1969",
      },
    ],
  },
];
