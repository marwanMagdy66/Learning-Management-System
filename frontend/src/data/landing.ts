import type { CourseCardModel } from "@/types";

/**
 * Static Course interface used for rich mock showcase during Phase 1.
 * Extended from CourseCardModel to ensure 100% interoperability with backend course contracts.
 */
export type Course = CourseCardModel & {
  id: number;
  title: string;
  instructor: string;
  category: string;
  level: string;
  duration: string;
  lessons: number;
  rating: number;
  reviews: string;
  price: number;
  originalPrice?: number;
  image: string;
  avatar: string;
};

export const categories = [
  { name: "Web Development", count: 124, icon: "Code2", tone: "violet" },
  { name: "Backend Development", count: 86, icon: "Database", tone: "blue" },
  { name: "Frontend Development", count: 98, icon: "PanelsTopLeft", tone: "cyan" },
  { name: "UI/UX Design", count: 72, icon: "PenTool", tone: "rose" },
  { name: "Artificial Intelligence", count: 64, icon: "BrainCircuit", tone: "amber" },
  { name: "Data Science", count: 58, icon: "ChartNoAxesCombined", tone: "indigo" },
  { name: "Cybersecurity", count: 43, icon: "ShieldCheck", tone: "emerald" },
  { name: "Business", count: 91, icon: "BriefcaseBusiness", tone: "slate" },
];

export const courses: Course[] = [
  {
    id: 1,
    title: "Full-Stack Web Development: From Zero to Production",
    instructor: "Maya Chen",
    category: "Web Development",
    level: "Beginner",
    duration: "28h 40m",
    lessons: 84,
    rating: 4.9,
    reviews: "3.2k",
    price: 79,
    originalPrice: 129,
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=128&q=85",
  },
  {
    id: 2,
    title: "Designing Digital Products People Love to Use",
    instructor: "Elena Rossi",
    category: "UI/UX Design",
    level: "Intermediate",
    duration: "18h 15m",
    lessons: 52,
    rating: 4.8,
    reviews: "2.4k",
    price: 64,
    image:
      "https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=1200&q=85",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=85",
  },
  {
    id: 3,
    title: "Applied AI: Build Intelligent Products with Python",
    instructor: "Dr. Marcus Reed",
    category: "Artificial Intelligence",
    level: "Advanced",
    duration: "24h 30m",
    lessons: 68,
    rating: 4.9,
    reviews: "1.8k",
    price: 89,
    originalPrice: 149,
    image:
      "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=1200&q=85",
    avatar:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=128&q=85",
  },
  {
    id: 4,
    title: "Modern Backend Systems with Node.js & PostgreSQL",
    instructor: "Jordan Blake",
    category: "Backend Development",
    level: "Intermediate",
    duration: "22h 10m",
    lessons: 61,
    rating: 4.8,
    reviews: "1.6k",
    price: 72,
    image:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=85",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=128&q=85",
  },
  {
    id: 5,
    title: "Data Storytelling: Insight, Analysis & Visualization",
    instructor: "Amara Okafor",
    category: "Data Science",
    level: "Beginner",
    duration: "16h 45m",
    lessons: 48,
    rating: 4.7,
    reviews: "986",
    price: 59,
    originalPrice: 99,
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=85",
    avatar:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=128&q=85",
  },
  {
    id: 6,
    title: "Cybersecurity Foundations for Modern Teams",
    instructor: "Noah Williams",
    category: "Cybersecurity",
    level: "Beginner",
    duration: "14h 20m",
    lessons: 44,
    rating: 4.8,
    reviews: "1.1k",
    price: 54,
    image:
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1200&q=85",
    avatar:
      "https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=128&q=85",
  },
  {
    id: 7,
    title: "React Architecture for Scalable Frontend Applications",
    instructor: "Sofia Lind",
    category: "Frontend Development",
    level: "Advanced",
    duration: "19h 35m",
    lessons: 56,
    rating: 4.9,
    reviews: "2.1k",
    price: 84,
    originalPrice: 119,
    image:
      "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=1200&q=85",
    avatar:
      "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=128&q=85",
  },
  {
    id: 8,
    title: "Python Essentials: Automate Your Everyday Work",
    instructor: "Ethan Cole",
    category: "Web Development",
    level: "Beginner",
    duration: "9h 50m",
    lessons: 37,
    rating: 4.6,
    reviews: "764",
    price: 0,
    image:
      "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1200&q=85",
    avatar:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=128&q=85",
  },
  {
    id: 9,
    title: "Business Strategy for Digital Products",
    instructor: "Lena Hoffmann",
    category: "Business",
    level: "Intermediate",
    duration: "12h 25m",
    lessons: 40,
    rating: 4.7,
    reviews: "892",
    price: 49,
    image:
      "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=85",
    avatar:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=128&q=85",
  },
  {
    id: 10,
    title: "SQL Mastery: From Queries to Data Modeling",
    instructor: "Amara Okafor",
    category: "Data Science",
    level: "Intermediate",
    duration: "15h 10m",
    lessons: 46,
    rating: 4.8,
    reviews: "1.4k",
    price: 62,
    image:
      "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1200&q=85",
    avatar:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=128&q=85",
  },
  {
    id: 11,
    title: "Ethical Hacking: Protect Systems by Thinking Like an Attacker",
    instructor: "Noah Williams",
    category: "Cybersecurity",
    level: "Advanced",
    duration: "26h 05m",
    lessons: 73,
    rating: 4.9,
    reviews: "1.3k",
    price: 92,
    originalPrice: 139,
    image:
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=85",
    avatar:
      "https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=128&q=85",
  },
  {
    id: 12,
    title: "Figma Foundations: Design Your First Product Interface",
    instructor: "Elena Rossi",
    category: "UI/UX Design",
    level: "Beginner",
    duration: "7h 45m",
    lessons: 31,
    rating: 4.6,
    reviews: "621",
    price: 0,
    image:
      "https://images.unsplash.com/photo-1613909207039-6b173b755cc1?auto=format&fit=crop&w=1200&q=85",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=85",
  },
];

export const instructors = [
  {
    name: "Maya Chen",
    specialty: "Software Engineering",
    bio: "Former engineering lead helping developers build production-ready systems with confidence.",
    rating: 4.9,
    students: "42K",
    courses: 8,
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=90",
  },
  {
    name: "Dr. Marcus Reed",
    specialty: "AI & Machine Learning",
    bio: "AI researcher translating complex ideas into practical tools for modern product teams.",
    rating: 4.9,
    students: "31K",
    courses: 6,
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=90",
  },
  {
    name: "Elena Rossi",
    specialty: "Product Design",
    bio: "Award-winning designer teaching the thinking behind intuitive, inclusive digital products.",
    rating: 4.8,
    students: "28K",
    courses: 5,
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=90",
  },
];

export const testimonials = [
  {
    quote:
      "The projects felt like real work, not classroom exercises. I rebuilt my portfolio and landed a frontend role within three months.",
    name: "Sofia Ramirez",
    role: "Frontend Developer at Miro",
    image:
      "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=160&q=85",
  },
  {
    quote:
      "Clear explanations, thoughtful structure, and a community that kept me moving. It changed how I approach learning technical subjects.",
    name: "Daniel Kim",
    role: "Product Analyst",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=85",
  },
  {
    quote:
      "I could learn around a full-time job without losing momentum. The progress system made every short study session feel meaningful.",
    name: "Priya Shah",
    role: "UX Designer at Atlassian",
    image:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=85",
  },
];
