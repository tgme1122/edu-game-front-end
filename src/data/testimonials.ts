export type Game = {
    id: string;
    title: string;
    slug: string;
    description: string;
    subject: "Matematika" | "Ingliz tili" | "Ona tili" | "Biologiya";
    grade: string;
    level: "Oddiy" | "O‘rta" | "Murakkab";
    players: number;
  };
  
  export const games: Game[] = [
    {
      id: "1",
      title: "So‘z qidiruv",
      slug: "soz-qidiruv",
      description: "Harflardan so‘z topish, diqqatni kuchaytiradi.",
      subject: "Ona tili",
      grade: "5–8",
      level: "O‘rta",
      players: 650,
    },
    {
      id: "2",
      title: "Tez hisobla",
      slug: "tez-hisobla",
      description: "Misollarni tez yechib, ball to‘pla!",
      subject: "Matematika",
      grade: "4–7",
      level: "Oddiy",
      players: 820,
    },
    {
      id: "3",
      title: "Grammar Rush",
      slug: "grammar-rush",
      description: "Ingliz tili grammatikasi bo‘yicha mini challenge.",
      subject: "Ingliz tili",
      grade: "6–9",
      level: "O‘rta",
      players: 540,
    },
    {
      id: "4",
      title: "Bio Quiz",
      slug: "bio-quiz",
      description: "Biologiya bo‘yicha tezkor testlar.",
      subject: "Biologiya",
      grade: "7–9",
      level: "Oddiy",
      players: 410,
    },
    {
      id: "5",
      title: "Lug‘at Duel",
      slug: "lugat-duel",
      description: "So‘z ma’nolari va sinonimlar bilan duel!",
      subject: "Ona tili",
      grade: "5–9",
      level: "Murakkab",
      players: 370,
    },
    {
      id: "6",
      title: "Math Puzzle",
      slug: "math-puzzle",
      description: "Mantiqiy masalalar va puzzle’lar.",
      subject: "Matematika",
      grade: "6–9",
      level: "Murakkab",
      players: 290,
    },
  ];
  

  export const testimonials = [

    {
  
      name: "John Doe",
  
      role: "Teacher",
  
      text: "This platform is amazing!",
  
    },
  
    {
  
      name: "Jane Smith",
  
      role: "Educator",
  
      text: "I love using this platform for my classes.",
  
    },
  
  ];