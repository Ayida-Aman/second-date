export type DateCategory =
  | "Romantic"
  | "Fun & Playful"
  | "Deep & Intentional";

type DateChoice =
  | {
      type: "options";
      prompt: string;
      summaryLabel: string;
      options: string[];
      recommendation?: {
        optionLabel: string;
        prompt: string;
        placeholder: string;
      };
    }
  | {
      type: "text";
      prompt: string;
      summaryLabel: string;
      placeholder: string;
    };

export type DateOption = {
  id: string;
  title: string;
  category: DateCategory;
  status: "available" | "coming-soon";
  description: string;
  time?: "6:00 PM" | "8:00 PM";
  checklist: string[];
  prompts?: string[];
  choice?: DateChoice;
  helper?: {
    type: "countdown-timer";
    durationSeconds: number;
  };
};

export const dateMenu: DateOption[] = [
  {
    id: "virtual-candlelight-dinner",
    title: "Virtual Candlelight Dinner",
    category: "Romantic",
    status: "available",
    description: "Dress up, order food, light candles, and eat together on a video call.",
    time: "6:00 PM",
    checklist: [
      "Dress up for our dinner date",
      "Order something delicious to eat",
      "Light a candle and get our video call ready",
    ],
  },
  {
    id: "sunset-date",
    title: "Sunset Date",
    category: "Romantic",
    status: "available",
    description:
      "Both go outside, watch the sunset, and video call while sharing the view.",
    time: "6:00 PM",
    checklist: [
      "Check the sunset time and pick a spot",
      "Bring a warm layer and something to sip",
      "Call each other when the sky starts to change",
    ],
  },
  {
    id: "love-letter-night",
    title: "Love Letter Night",
    category: "Romantic",
    status: "available",
    description: "Write letters to each other and read them aloud.",
    time: "8:00 PM",
    checklist: [
      "Find paper and your favorite pen",
      "Write a little about what you love",
      "Keep your letters somewhere special",
    ],
  },
  {
    id: "islamic-documentary-night",
    title: "Islamic Documentary Night",
    category: "Romantic",
    status: "available",
    description:
      "Choose a documentary, grab chips and hot chocolate, and watch together on a video call.",
    time: "8:00 PM",
    checklist: [
      "Choose one documentary from the list",
      "Get chips and hot chocolate ready",
      "Start a call and sync your screens",
    ],
    choice: {
      type: "options",
      prompt: "Which documentary should we watch?",
      summaryLabel: "Documentary",
      options: [
        "One Day in the Haram",
        "Inside Mecca",
        "Islam: Empire of Faith",
        "The Life of Muhammad",
      ],
      recommendation: {
        optionLabel: "I'll recommend one",
        prompt: "What documentary do you recommend?",
        placeholder: "Type the documentary title",
      },
    },
  },
  {
    id: "online-gaming-night",
    title: "Online Gaming Night",
    category: "Fun & Playful",
    status: "available",
    description: "Choose which game we should play together.",
    time: "8:00 PM",
    checklist: [
      "Choose the game you want to play",
      "We'll get the game link ready",
      "Bring your best playful competitive energy",
    ],
    choice: {
      type: "options",
      prompt: "Which game should we play?",
      summaryLabel: "Game",
      options: ["Chess", "UNO", "Skribbl.io", "Online trivia"],
    },
  },
  {
    id: "draw-each-other",
    title: "Draw Each Other",
    category: "Fun & Playful",
    status: "available",
    description:
      "Draw each other's faces in 5 minutes. No artistic skills allowed!",
    time: "8:00 PM",
    checklist: [
      "Bring paper and something to draw with",
      "Set up your video call so you can see each other",
      "Reveal your masterpieces when the timer ends",
    ],
    helper: {
      type: "countdown-timer",
      durationSeconds: 300,
    },
  },
  {
    id: "outfit-challenge",
    title: "Outfit Challenge",
    category: "Fun & Playful",
    status: "coming-soon",
    description:
      "Give each other a theme and create an outfit using clothes you already own.",
    checklist: [
      "Pick a theme for each other",
      "Build an outfit from what you already own",
      "Save the big reveal for your call",
    ],
  },
  {
    id: "cook-together",
    title: "Cook Together",
    category: "Fun & Playful",
    status: "coming-soon",
    description: "Choose one recipe and see whose version looks better.",
    checklist: [
      "Choose one recipe and gather ingredients",
      "Set up your phones where you can cook",
      "Save room for a taste test",
    ],
  },
  {
    id: "memory-lane",
    title: "Memory Lane",
    category: "Deep & Intentional",
    status: "coming-soon",
    description:
      "Share old pictures, revisit favorite memories, and tell each other what you remember.",
    checklist: [
      "Gather a few favorite photos",
      "Pick a memory you love to tell",
      "Take your time listening to each other",
    ],
  },
  {
    id: "dream-life-planning",
    title: "Dream Life Planning",
    category: "Deep & Intentional",
    status: "coming-soon",
    description:
      "Design our dream home, future travels, family traditions, and life together.",
    checklist: [
      "Bring a notebook or open a shared note",
      "Dream up a home, trip, or family tradition",
      "Keep it playful—there are no wrong ideas",
    ],
    prompts: [
      "What would make a place feel like home to us?",
      "Where would you love for us to travel together?",
      "What tradition would you like our family to have?",
    ],
  },
  {
    id: "question-night",
    title: "Question Night",
    category: "Deep & Intentional",
    status: "coming-soon",
    description: "Ask each other questions we've never thought to ask.",
    checklist: [
      "Get comfortable with a favorite drink",
      "Take turns choosing questions",
      "Stay curious and make space for every answer",
    ],
    prompts: [
      "What is something you've always wanted to learn?",
      "When do you feel most understood?",
      "What small thing brings you a lot of joy?",
    ],
  },
  {
    id: "faith-date",
    title: "Faith Date",
    category: "Deep & Intentional",
    status: "available",
    description:
      "Choose which surah we should study, come prepared, and read Quran together, discuss a lesson, make du'a for each other, and talk about the kind of marriage we want to build.",
    time: "8:00 PM",
    checklist: [
      "Choose which surah we should study",
      "Come prepared to read and share a reflection",
      "Find a quiet, comfortable place",
    ],
    choice: {
      type: "text",
      prompt: "Which surah should we study?",
      summaryLabel: "Surah",
      placeholder: "Type the surah you'd like to study",
    },
    prompts: [
      "What lesson from what we read stayed with you?",
      "What is one way we can support each other's faith?",
      "What kind of home do we hope to build together?",
    ],
  },
];

export const categories = [
  "All",
  "Romantic",
  "Fun & Playful",
  "Deep & Intentional",
] as const;

export type DateCategoryFilter = (typeof categories)[number];
