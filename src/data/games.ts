export type GameLevel = "Oddiy" | "O‘rta" | "Murakkab";
export type GameSubject = "Matematika" | "Ingliz tili" | "Ona tili" | "Biologiya" | "Mantiq";

export type Game = {
  id: string;
  title: string;
  slug: string;
  description: string;
  subject: GameSubject;
  grade: string;
  level: GameLevel;
  players: number;
  status: "ready" | "soon";
  gameKey?: string; // maxsus o'yinlar uchun kalit
};

export const games: Game[] = [
  {
    id: "1",
    title: "So‘z-qidiruv",
    slug: "soz-qidiruv",
    description: "Harflardan so‘z topish, diqqatni kuchaytiradi.",
    subject: "Ona tili",
    grade: "5–8",
    level: "O‘rta",
    players: 650,
    status: "ready",
    gameKey: "soz-qidiruv",
  },
  {
    id: "2",
    title: "Tez-hisobla",
    slug: "tez-hisobla",
    description: "Misollarni tez yechib, ball to‘pla!",
    subject: "Matematika",
    grade: "4–7",
    level: "Oddiy",
    players: 820,
    status: "ready",
    gameKey: "tez-hisobla",
  },
  {
    id: "3",
    title: "Grammar-Rush",
    slug: "grammar-rush",
    description: "Ingliz tili grammatikasi bo‘yicha mini challenge.",
    subject: "Ingliz tili",
    grade: "6–9",
    level: "O‘rta",
    players: 540,
    status: "ready",
    gameKey: "grammar-rush",
  },
  {
    id: "4",
    title: "Bio-Quiz",
    slug: "bio-quiz",
    description: "Biologiya bo‘yicha tezkor testlar.",
    subject: "Biologiya",
    grade: "7–9",
    level: "Oddiy",
    players: 410,
    status: "soon",
    gameKey: "bio-quiz",
  },
  {
    id: "5",
    title: "Lug‘at-Duel",
    slug: "lugat-duel",
    description: "So‘z ma’nolari va sinonimlar bilan duel!",
    subject: "Ona tili",
    grade: "5–9",
    level: "Murakkab",
    players: 370,
    status: "ready",
    gameKey: "lugat-duel",
  },
  {
    id: "6",
    title: "Math-Puzzle",
    slug: "math-puzzle",
    description: "Mantiqiy masalalar va puzzle’lar.",
    subject: "Matematika",
    grade: "6–9",
    level: "Murakkab",
    players: 290,
    status: "ready",
    gameKey: "math-puzzle",
  },
  {
    id: "7",
    title: "Baraban",
    slug: "baraban",
    description: "Ismlar orasidan tasodifiy tanlab beradi — dars uchun zo‘r!",
    subject: "Ona tili",
    grade: "Barchasi",
    level: "Oddiy",
    players: 120,
    status: "ready",
    gameKey: "baraban",
  },

  {
    id: "8",
    title: "Xotira-o‘yini",
    slug: "memory-game",
    description: "Raqamlarni eslab qolib ketma-ket bosib chiqing.",
    subject: "Mantiq",
    grade: "Barchasi",
    level: "Oddiy",
    players: 150,
    status: "ready", 
    gameKey: "memory-game",
  },
  {
    id: "9",
    title: "Frog Quiz",
    slug: "frog-quiz",
    description: "Juda qiziqarli va interaktiv viktorina o‘yini.",
    subject: "Mantiq",
    grade: "5–9",
    level: "O‘rta",
    players: 200,
    status: "ready",
    gameKey: "frog-quiz",
  }
];
  



