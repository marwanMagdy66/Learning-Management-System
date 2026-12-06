import { courses, type Course } from "./landing";

export type Lesson = {
  id: string;
  title: string;
  position?: number;
  duration?: string;
  isPreview?: boolean;
  type?: "video" | "reading" | "quiz" | "exercise";
  videoUrl?: string | null;
  videoPublicId?: string | null;
};

export type CurriculumSection = {
  id: string;
  title: string;
  position?: number;
  duration?: string;
  lessons: Lesson[];
};

export type CourseReview = {
  id: string;
  author: string;
  avatar?: string;
  role?: string;
  rating: number;
  date: string;
  comment: string;
  helpfulCount?: number;
};

export type CourseDetail = Omit<Course, "id"> & {
  id: string | number;
  headline?: string;
  description: string[];
  lastUpdated?: string;
  language?: string;
  subtitles?: string[];
  studentsEnrolled?: number;
  certificate?: boolean;
  downloadableResources?: number;
  whatYouWillLearn?: string[];
  requirements?: string[];
  targetAudience?: string[];
  curriculum: CurriculumSection[];
  ratingDistribution?: { stars: number; percentage: number; count: number }[];
  reviewsList?: CourseReview[];
  instructorDetails?: {
    name: string;
    avatar?: string;
    specialty?: string;
    bio?: string;
    rating?: number;
    reviewsCount?: string;
    studentsCount?: string;
    coursesCount?: number;
  };
};

const defaultInstructorsInfo: Record<string, { specialty: string; bio: string; students: string; courses: number }> = {
  "Maya Chen": {
    specialty: "Principal Software Engineer & Cloud Architect",
    bio: "Former engineering lead at Stripe and Vercel. Maya has built high-throughput web applications for over a decade and has taught over 45,000 engineers modern cloud-native architecture.",
    students: "45K",
    courses: 8,
  },
  "Elena Rossi": {
    specialty: "Head of Product Design & Design Systems Lead",
    bio: "Elena is an award-winning product designer who previously led design system initiatives at Miro and Figma. She specializes in crafting intuitive user experiences and accessible UI components.",
    students: "38K",
    courses: 5,
  },
  "Dr. Marcus Reed": {
    specialty: "AI Research Scientist & Systems Engineer",
    bio: "Dr. Reed holds a PhD in Computer Science from Stanford and works on LLM alignment and agentic workflows. He bridges the gap between deep academic theory and production software engineering.",
    students: "34K",
    courses: 6,
  },
  "Jordan Blake": {
    specialty: "Staff Backend Engineer & Distributed Systems Specialist",
    bio: "Jordan has designed and maintained microservices handling tens of thousands of requests per second. He focuses on data modeling, connection pooling, and resilient API contracts.",
    students: "29K",
    courses: 4,
  },
  "Amara Okafor": {
    specialty: "Lead Data Scientist & Analytics Consultant",
    bio: "Amara has guided Fortune 500 analytics transformations. She teaches teams how to extract actionable intelligence from complex data pipelines and communicate results with visual clarity.",
    students: "26K",
    courses: 5,
  },
  "Noah Williams": {
    specialty: "Senior Information Security Architect",
    bio: "Certified Ethical Hacker (CEH) and penetration testing specialist. Noah works with fintech and enterprise healthcare companies to harden web endpoints against modern cyber threats.",
    students: "22K",
    courses: 4,
  },
  "Sofia Lind": {
    specialty: "Senior Frontend Architect & Open Source Contributor",
    bio: "Sofia has spent eight years optimizing React rendering engines and building mission-critical SPAs. She is passionate about TypeScript strict typing and performance profiling.",
    students: "31K",
    courses: 3,
  },
  "Ethan Cole": {
    specialty: "Automation Engineer & Developer Advocate",
    bio: "Ethan empowers technical and non-technical teams to eliminate repetitive tasks through pragmatic Python scripts, web scraping, and third-party API integrations.",
    students: "19K",
    courses: 3,
  },
  "Lena Hoffmann": {
    specialty: "VP of Product Strategy & Tech Venture Advisor",
    bio: "Lena has scaled three B2B SaaS startups from pre-seed to Series B. She mentors product managers on unit economics, user acquisition loops, and sustainable pricing models.",
    students: "17K",
    courses: 2,
  },
};

const courseDetailsData: Record<number, Partial<CourseDetail>> = {
  1: {
    headline: "Master TypeScript, React, Node.js, PostgreSQL, and modern Docker deployment from scratch.",
    description: [
      "This is not another tutorial where you build a toy todo list and struggle when building real software. This comprehensive course takes you step-by-step through architecting, building, and deploying an enterprise-grade full-stack platform.",
      "You will write production-grade TypeScript on both the client and server, integrate resilient PostgreSQL databases with Prisma ORM, configure secure JWT authentication, and deploy everything with Docker and CI/CD pipelines to AWS.",
      "By the end of this course, you will have the confidence and muscle memory to build scalable digital products from an empty folder all the way to a live production URL.",
    ],
    lastUpdated: "November 2026",
    language: "English",
    subtitles: ["English [Auto]", "Spanish", "German", "French"],
    studentsEnrolled: 18420,
    certificate: true,
    downloadableResources: 42,
    whatYouWillLearn: [
      "Architect full-stack applications with TypeScript across React 19 and Node.js",
      "Model relational schemas and perform optimized migrations with PostgreSQL & Prisma",
      "Implement secure authentication with HTTP-only cookies, refresh tokens, and RBAC",
      "Handle complex server-side validation and structured error handling",
      "Build fluid client-side interfaces with modern Tailwind CSS and optimistic state updates",
      "Containerize applications with multi-stage Dockerfiles for staging and production",
      "Set up automated GitHub Actions for linting, testing, and automated preview deploys",
      "Implement real-time features using WebSockets and server-sent events (SSE)",
    ],
    requirements: [
      "Basic understanding of HTML, CSS, and modern JavaScript (ES6+)",
      "A computer running Windows, macOS, or Linux with Node.js installed",
      "No previous experience with backend development or databases is required",
      "A curious mindset and willingness to build real-world software",
    ],
    targetAudience: [
      "Frontend developers looking to bridge the gap and become full-stack engineers",
      "Self-taught programmers who want a structured, end-to-end industry blueprint",
      "Computer science students preparing for technical interviews and senior roles",
      "Founders and indie makers who want to build and launch their own SaaS MVPs",
    ],
    curriculum: [
      {
        id: "sec-1",
        title: "Foundation: Architecture, Tooling & Modern TypeScript",
        duration: "3h 45m",
        lessons: [
          { id: "l-101", title: "Course Introduction & Project Architecture Overview", duration: "12:15", isPreview: true, type: "video" },
          { id: "l-102", title: "Setting Up the Monorepo with Turborepo & pnpm", duration: "18:40", isPreview: true, type: "video" },
          { id: "l-103", title: "Strict TypeScript Configuration: Client vs Server", duration: "24:10", type: "video" },
          { id: "l-104", title: "Modern Linting and Code Formatting Pipelines", duration: "14:30", type: "reading" },
          { id: "l-105", title: "Architecture Quiz: Clean Architecture Principles", duration: "15:00", type: "quiz" },
        ],
      },
      {
        id: "sec-2",
        title: "Relational Data Modeling with PostgreSQL & Prisma",
        duration: "6h 20m",
        lessons: [
          { id: "l-201", title: "PostgreSQL Architecture & Local Docker Setup", duration: "16:45", isPreview: true, type: "video" },
          { id: "l-202", title: "Database Schema Design: Relations, Indexes & Constraints", duration: "28:10", type: "video" },
          { id: "l-203", title: "Writing Complex Prisma Queries with Type Safety", duration: "32:00", type: "video" },
          { id: "l-204", title: "Handling Migrations in Teams Without Data Loss", duration: "21:30", type: "video" },
          { id: "l-205", title: "Hands-on Exercise: Seeding 50,000 Realistic Records", duration: "45:00", type: "exercise" },
        ],
      },
      {
        id: "sec-3",
        title: "Backend API: NestJS, REST & Bulletproof Authentication",
        duration: "7h 15m",
        lessons: [
          { id: "l-301", title: "RESTful API Standards & DTO Validation with Zod", duration: "25:30", isPreview: true, type: "video" },
          { id: "l-302", title: "JWT Auth: Access Tokens, Refresh Rotation & Cookies", duration: "38:45", type: "video" },
          { id: "l-303", title: "Role-Based Access Control (RBAC) Middleware & Guards", duration: "30:15", type: "video" },
          { id: "l-304", title: "Rate Limiting, CORS & Security Headers with Helmet", duration: "19:20", type: "video" },
          { id: "l-305", title: "File Uploads to S3-Compatible Storage with Presigned URLs", duration: "35:10", type: "video" },
        ],
      },
      {
        id: "sec-4",
        title: "Frontend Experience: React 19, Routing & State Management",
        duration: "6h 50m",
        lessons: [
          { id: "l-401", title: "Client Architecture & Global State Strategy", duration: "22:15", type: "video" },
          { id: "l-402", title: "Optimistic UI Updates with React Server Actions & Hooks", duration: "34:40", type: "video" },
          { id: "l-403", title: "Infinite Queries, Caching & Revalidation", duration: "29:05", type: "video" },
          { id: "l-404", title: "Building Accessible Modal Dialogs and Data Tables", duration: "41:20", type: "video" },
          { id: "l-405", title: "Frontend Performance Profiling & Bundle Splitting", duration: "26:30", type: "video" },
        ],
      },
      {
        id: "sec-5",
        title: "Production Deployment: Docker, CI/CD & Monitoring",
        duration: "4h 30m",
        lessons: [
          { id: "l-501", title: "Multi-Stage Docker Builds for React & Node", duration: "27:50", type: "video" },
          { id: "l-502", title: "Setting Up GitHub Actions for Automated Testing & CD", duration: "31:10", type: "video" },
          { id: "l-503", title: "Production Secrets Management and Environment Isolation", duration: "18:40", type: "reading" },
          { id: "l-504", title: "Health Checks, Error Tracking with Sentry & Uptime Alerts", duration: "24:15", type: "video" },
          { id: "l-505", title: "Final Capstone Project Review & Graduation Checklist", duration: "30:00", type: "exercise" },
        ],
      },
    ],
    ratingDistribution: [
      { stars: 5, percentage: 86, count: 2752 },
      { stars: 4, percentage: 11, count: 352 },
      { stars: 3, percentage: 2, count: 64 },
      { stars: 2, percentage: 1, count: 22 },
      { stars: 1, percentage: 0, count: 10 },
    ],
    reviewsList: [
      {
        id: "rev-1",
        author: "Marcus Vance",
        avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80",
        role: "Senior Software Engineer @ Deliveroo",
        rating: 5,
        date: "2 weeks ago",
        comment:
          "Easily the best investment I made this year. Maya doesn't just show code on screen; she explains the tradeoffs between different architectural choices. The section on database indexing and JWT refresh token rotation alone was worth twice the course price.",
        helpfulCount: 38,
      },
      {
        id: "rev-2",
        author: "Sarah Al-Mansoor",
        avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=120&q=80",
        role: "Full Stack Developer",
        rating: 5,
        date: "1 month ago",
        comment:
          "The pace is crisp and there is zero fluff. Everything from Turborepo to Docker and CI/CD reflects current industry standards for 2026. Highly recommended for anyone wanting to build serious production web apps.",
        helpfulCount: 24,
      },
      {
        id: "rev-3",
        author: "Lucas Zimmermann",
        avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80",
        role: "Bootcamp Graduate",
        rating: 5,
        date: "2 months ago",
        comment:
          "Coming out of a bootcamp, I knew syntax but didn't know how production systems actually fit together. This course filled all those gaps. I felt completely prepared during my technical system design interview.",
        helpfulCount: 19,
      },
    ],
  },
  2: {
    headline: "Transform complex user problems into clean, high-conversion interfaces that users love.",
    description: [
      "Product design is not just about making things look pretty. It is about understanding user psychology, reducing cognitive load, and creating frictionless pathways through digital experiences.",
      "Elena Rossi shares frameworks honed from years of designing products used by millions of people daily. Learn how to conduct fast user research, translate insights into responsive Figma component libraries, and validate your hypotheses with rapid interactive prototypes.",
      "You'll build a complete SaaS product design system from scratch, including tokenized color systems, accessible typography hierarchies, and dark mode variants.",
    ],
    lastUpdated: "October 2026",
    language: "English",
    subtitles: ["English [Auto]", "Italian", "Portuguese"],
    studentsEnrolled: 14210,
    certificate: true,
    downloadableResources: 36,
    whatYouWillLearn: [
      "Master the end-to-end design process: research, wireframing, high-fidelity UI, and testing",
      "Build scalable Figma design systems with auto-layout, variables, and components",
      "Design accessible interfaces adhering to WCAG 2.2 AA standards",
      "Craft micro-interactions and animations that communicate system state",
      "Structure usability testing sessions that uncover high-impact UX friction points",
      "Handoff specs seamlessly to engineering teams with tokenized design tokens",
    ],
    requirements: [
      "No previous design experience required — beginner to intermediate friendly",
      "A free Figma account and modern web browser",
      "Desire to understand user behavior and visual hierarchy",
    ],
    targetAudience: [
      "UI/UX designers looking to level up their product thinking and design system skills",
      "Frontend engineers wanting to develop an eye for great design and aesthetics",
      "Product managers and founders who want to design high-fidelity prototypes fast",
    ],
    curriculum: [
      {
        id: "sec-201",
        title: "Product Thinking & Problem Framing",
        duration: "2h 45m",
        lessons: [
          { id: "l-211", title: "Why Good Products Fail: The Mental Model Gap", duration: "14:10", isPreview: true, type: "video" },
          { id: "l-212", title: "Conducting Guerilla User Research on a Budget", duration: "21:30", isPreview: true, type: "video" },
          { id: "l-213", title: "Journey Mapping & Friction Point Identification", duration: "19:40", type: "video" },
          { id: "l-214", title: "Framework: The 5-Step Product Scope Canvas", duration: "15:00", type: "reading" },
        ],
      },
      {
        id: "sec-202",
        title: "Visual Foundations: Typography, Spacing & Color Science",
        duration: "4h 10m",
        lessons: [
          { id: "l-221", title: "The 8pt Grid & Spatial Harmony in Enterprise Apps", duration: "24:50", isPreview: true, type: "video" },
          { id: "l-222", title: "Creating Intentional Color Palettes (and Dark Mode)", duration: "28:15", type: "video" },
          { id: "l-223", title: "Typography Scale & Line-Height Precision", duration: "18:40", type: "video" },
          { id: "l-224", title: "Visual Weight & Information Hierarchy Drill", duration: "32:00", type: "exercise" },
        ],
      },
      {
        id: "sec-203",
        title: "Building a Living Design System in Figma",
        duration: "6h 20m",
        lessons: [
          { id: "l-231", title: "Design Tokens: Color, Spacing, Radius & Shadows", duration: "31:20", type: "video" },
          { id: "l-232", title: "Atomic Components: Buttons, Inputs, Selects & Chips", duration: "38:40", type: "video" },
          { id: "l-233", title: "Advanced Auto-Layout: Complex Nested Card Patterns", duration: "29:15", type: "video" },
          { id: "l-234", title: "Component Variants, Properties & Slot Architecture", duration: "34:50", type: "video" },
        ],
      },
      {
        id: "sec-204",
        title: "Interactive Prototyping & Developer Handoff",
        duration: "5h 00m",
        lessons: [
          { id: "l-241", title: "Smart Animate: Transitions and Seamless State Changes", duration: "26:30", type: "video" },
          { id: "l-242", title: "Usability Testing Script & Observer Guidelines", duration: "22:15", type: "reading" },
          { id: "l-243", title: "Exporting Tokens to Code via Figma Dev Mode", duration: "27:40", type: "video" },
          { id: "l-244", title: "Portfolio Capstone: Presenting Your Design Case Study", duration: "35:00", type: "exercise" },
        ],
      },
    ],
    ratingDistribution: [
      { stars: 5, percentage: 84, count: 2016 },
      { stars: 4, percentage: 13, count: 312 },
      { stars: 3, percentage: 2, count: 48 },
      { stars: 2, percentage: 1, count: 18 },
      { stars: 1, percentage: 0, count: 6 },
    ],
    reviewsList: [
      {
        id: "rev-201",
        author: "Liam O'Connor",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
        role: "UX Designer @ Shopify",
        rating: 5,
        date: "3 weeks ago",
        comment:
          "Elena's breakdown of design tokens and Figma auto-layout saved our team weeks of rework. This course gives you real-world design systems patterns that scale across large product organizations.",
        helpfulCount: 42,
      },
      {
        id: "rev-202",
        author: "Chloe Dubois",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80",
        role: "Frontend Engineer",
        rating: 5,
        date: "1 month ago",
        comment:
          "As an engineer who was terrified of Figma, this course was eye-opening. I now understand why designers structure files the way they do, and our handoffs have become 10x smoother.",
        helpfulCount: 29,
      },
    ],
  },
  3: {
    headline: "Go beyond simple prompts: architect, evaluate, and deploy autonomous LLM agents and workflows in Python.",
    description: [
      "Artificial intelligence is rapidly shifting from chat interfaces to autonomous systems that reason, call external APIs, inspect databases, and collaborate with humans in real-time.",
      "Dr. Marcus Reed leads you through the engineering principles required to build reliable AI-powered products. You will build vector retrieval systems with hybrid search, implement agent loops with self-reflection and tool execution, and implement robust evaluation harnesses to measure hallucination rates and output quality.",
      "No superficial wrapper tutorials — you will write clean, testable Python code that integrates state-of-the-art open-source and proprietary models.",
    ],
    lastUpdated: "November 2026",
    language: "English",
    subtitles: ["English [Auto]", "Spanish", "Japanese", "Mandarin"],
    studentsEnrolled: 22150,
    certificate: true,
    downloadableResources: 58,
    whatYouWillLearn: [
      "Build production-ready Retrieval-Augmented Generation (RAG) with hybrid reranking",
      "Design multi-turn autonomous agents with structured tool calling and schema validation",
      "Implement persistent agent memory architectures and contextual summarization",
      "Benchmark model outputs using LLM-as-a-judge and semantic similarity metrics",
      "Optimize inference costs using prompt caching, token budgets, and model routing",
      "Deploy scalable AI microservices with FastAPI and async streaming responses",
    ],
    requirements: [
      "Comfortable writing Python (functions, classes, async/await)",
      "Basic familiarity with REST APIs and JSON data structures",
      "No prior machine learning or calculus background required",
    ],
    targetAudience: [
      "Python developers and software engineers building AI-powered product features",
      "Data scientists wanting to transition into LLM application engineering",
      "Technical architects designing scalable AI pipelines for enterprises",
    ],
    curriculum: [
      {
        id: "sec-301",
        title: "LLM Fundamentals & Structured Generation",
        duration: "4h 15m",
        lessons: [
          { id: "l-311", title: "Modern LLM Landscape: Architecture, Context & Latency", duration: "18:20", isPreview: true, type: "video" },
          { id: "l-312", title: "Structured Outputs with Pydantic & Function Calling", duration: "26:40", isPreview: true, type: "video" },
          { id: "l-313", title: "Streaming Tokens with FastAPI & Server-Sent Events", duration: "24:15", type: "video" },
          { id: "l-314", title: "Token Optimization, Caching & Fallback Routers", duration: "21:50", type: "video" },
        ],
      },
      {
        id: "sec-302",
        title: "Production RAG: Chunking, Vectors & Reranking",
        duration: "6h 40m",
        lessons: [
          { id: "l-321", title: "Semantic Search vs Keyword Search: Why Hybrid Wins", duration: "27:10", isPreview: true, type: "video" },
          { id: "l-322", title: "Context-Aware Document Chunking Strategies", duration: "31:40", type: "video" },
          { id: "l-323", title: "Embedding Models, Dimensions & Vector Indexing", duration: "34:20", type: "video" },
          { id: "l-324", title: "Cross-Encoder Reranking for Precision Retrieval", duration: "29:50", type: "video" },
          { id: "l-325", title: "RAG Benchmark Suite: Measuring Hallucinations", duration: "42:00", type: "exercise" },
        ],
      },
      {
        id: "sec-303",
        title: "Agentic Systems: Reasoning Loops & Tool Execution",
        duration: "7h 35m",
        lessons: [
          { id: "l-331", title: "ReAct Pattern: Thought, Action, Observation Loops", duration: "33:15", type: "video" },
          { id: "l-332", title: "Dynamic Tool Orchestration & Sandboxed Code Execution", duration: "41:20", type: "video" },
          { id: "l-333", title: "Persistent Memory: Short-Term vs Long-Term State", duration: "36:10", type: "video" },
          { id: "l-334", title: "Multi-Agent Collaboration: Planner, Worker, Verifier", duration: "45:30", type: "video" },
        ],
      },
      {
        id: "sec-304",
        title: "Observability, Evaluation & Cloud Deployment",
        duration: "6h 00m",
        lessons: [
          { id: "l-341", title: "Tracing Agent Runs with OpenTelemetry & Langfuse", duration: "28:10", type: "video" },
          { id: "l-342", title: "Automated Evals: Setting Up LLM-as-a-Judge Pipelines", duration: "34:00", type: "video" },
          { id: "l-343", title: "Dockerizing Async FastAPI Services for Production", duration: "25:40", type: "video" },
          { id: "l-344", title: "Capstone Project: Deploy an Autonomous Research Agent", duration: "55:00", type: "exercise" },
        ],
      },
    ],
    ratingDistribution: [
      { stars: 5, percentage: 91, count: 1638 },
      { stars: 4, percentage: 7, count: 126 },
      { stars: 3, percentage: 1, count: 20 },
      { stars: 2, percentage: 1, count: 10 },
      { stars: 1, percentage: 0, count: 6 },
    ],
    reviewsList: [
      {
        id: "rev-301",
        author: "Devin Brooks",
        avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=120&q=80",
        role: "AI Tech Lead",
        rating: 5,
        date: "1 week ago",
        comment:
          "Outstanding curriculum. Most AI courses teach you how to call an OpenAI endpoint. Dr. Reed teaches you how to build real evaluation frameworks, handle degraded responses, and route between models based on latency and cost.",
        helpfulCount: 56,
      },
      {
        id: "rev-302",
        author: "Ananya Patel",
        avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80",
        role: "Backend Engineer @ Klarna",
        rating: 5,
        date: "3 weeks ago",
        comment:
          "The section on cross-encoder rerankers and hybrid search completely overhauled our company's internal knowledge base search. Highly practical and technically rigorous.",
        helpfulCount: 31,
      },
    ],
  },
};

export function getCourseDetailById(id: number): CourseDetail | null {
  const base = courses.find((item) => item.id === id);
  if (!base) return null;

  const overrides = courseDetailsData[id] || {};
  const instructorKey = base.instructor;
  const instructorMeta = defaultInstructorsInfo[instructorKey] || {
    specialty: `${base.category} Specialist`,
    bio: `${base.instructor} has over 8 years of industry experience teaching and mentoring thousands of students worldwide.`,
    students: "25K",
    courses: 4,
  };

  const defaultSections: CurriculumSection[] = [
    {
      id: "sec-1",
      title: "Core Foundations & Setup",
      duration: "3h 15m",
      lessons: [
        { id: "l-1", title: `Welcome to ${base.title}`, duration: "08:45", isPreview: true, type: "video" },
        { id: "l-2", title: "Development Environment & Tooling Walkthrough", duration: "16:20", isPreview: true, type: "video" },
        { id: "l-3", title: "Key Principles and Industry Architecture", duration: "24:10", type: "video" },
        { id: "l-4", title: "Project Blueprint & Exercise Files", duration: "10:00", type: "reading" },
      ],
    },
    {
      id: "sec-2",
      title: "Deep Dive: Practical Patterns & Implementation",
      duration: "5h 45m",
      lessons: [
        { id: "l-5", title: "Structuring the Core Architecture", duration: "28:30", type: "video" },
        { id: "l-6", title: "Best Practices & Common Gotchas", duration: "22:15", type: "video" },
        { id: "l-7", title: "Building Feature Set A: Interactive Walkthrough", duration: "34:00", type: "video" },
        { id: "l-8", title: "Hands-on Exercise: Implement the Core Module", duration: "45:00", type: "exercise" },
      ],
    },
    {
      id: "sec-3",
      title: "Advanced Scenarios & Real-world Optimization",
      duration: "4h 50m",
      lessons: [
        { id: "l-9", title: "Performance Profiling & Bottleneck Detection", duration: "31:10", type: "video" },
        { id: "l-10", title: "Security, Edge Cases & Error Boundaries", duration: "26:40", type: "video" },
        { id: "l-11", title: "Automated Testing & Quality Assurance", duration: "29:15", type: "video" },
        { id: "l-12", title: "Module Knowledge Check", duration: "15:00", type: "quiz" },
      ],
    },
    {
      id: "sec-4",
      title: "Production Deployment & Capstone Project",
      duration: "3h 40m",
      lessons: [
        { id: "l-13", title: "Packaging for Production & CI/CD", duration: "25:30", type: "video" },
        { id: "l-14", title: "Monitoring, Analytics & Health Diagnostics", duration: "20:45", type: "video" },
        { id: "l-15", title: "Final Capstone Project: End-to-End Review", duration: "50:00", type: "exercise" },
        { id: "l-16", title: "Next Steps & Industry Career Pathways", duration: "12:00", type: "video" },
      ],
    },
  ];

  const defaultOutcomes = [
    `Master foundational to advanced concepts in ${base.category}`,
    "Build real-world production projects to showcase in your portfolio",
    "Gain confidence solving complex technical challenges independently",
    "Apply industry best practices for clean architecture and maintainability",
    "Learn performance optimization and profiling techniques",
    "Understand modern tooling and automated testing workflows",
    "Prepare for high-paying technical interviews and senior roles",
    "Earn a verifiable Certificate of Completion to share on LinkedIn",
  ];

  const defaultReviews: CourseReview[] = [
    {
      id: "rev-gen-1",
      author: "Alex Morgan",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80",
      role: "Software Developer",
      rating: 5,
      date: "3 weeks ago",
      comment: `The depth of explanation in ${base.title} is simply fantastic. ${base.instructor} does an incredible job connecting concepts to actual problems encountered in everyday work.`,
      helpfulCount: 22,
    },
    {
      id: "rev-gen-2",
      author: "Jessica Lee",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
      role: "Product Specialist",
      rating: 5,
      date: "1 month ago",
      comment:
        "The curriculum is logically organized and never skips steps. The exercises after each module really helped solidify my understanding.",
      helpfulCount: 15,
    },
    {
      id: "rev-gen-3",
      author: "Tariq Mansoor",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80",
      role: "Technical Lead",
      rating: 4,
      date: "2 months ago",
      comment:
        "Solid, practical advice with modern 2026 standards. Would recommend to any developer looking to sharpen their skills.",
      helpfulCount: 11,
    },
  ];

  return {
    ...base,
    headline: overrides.headline || `An intensive, project-driven guide to mastering ${base.title.toLowerCase()}.`,
    description: overrides.description || [
      `Welcome to ${base.title}. This course is engineered to take you from foundational concepts to real-world mastery with structured, hands-on modules.`,
      `Led by ${base.instructor}, you'll dive deep into modern techniques, industry-standard tooling, and practical projects designed to help you stand out in the competitive tech landscape.`,
      "Every concept is backed by code repositories, architecture diagrams, and exercises that simulate true commercial challenges.",
    ],
    lastUpdated: overrides.lastUpdated || "November 2026",
    language: overrides.language || "English",
    subtitles: overrides.subtitles || ["English [Auto]", "Spanish", "German"],
    studentsEnrolled: overrides.studentsEnrolled || 12450 + base.id * 890,
    certificate: overrides.certificate !== undefined ? overrides.certificate : true,
    downloadableResources: overrides.downloadableResources || 24 + base.lessons,
    whatYouWillLearn: overrides.whatYouWillLearn || defaultOutcomes,
    requirements: overrides.requirements || [
      "Basic general computer literacy and desire to learn",
      "No specialized prior software needed — all tools used are free and open-source",
      "A computer running Windows, macOS, or Linux",
    ],
    targetAudience: overrides.targetAudience || [
      "Aspiring professionals wanting to build in-demand technical skills",
      "Developers, designers, or analysts looking to stay ahead of industry curves",
      "Self-directed learners who appreciate structured, fluff-free curriculum",
    ],
    curriculum: overrides.curriculum || defaultSections,
    ratingDistribution: overrides.ratingDistribution || [
      { stars: 5, percentage: 82, count: 1420 },
      { stars: 4, percentage: 14, count: 240 },
      { stars: 3, percentage: 3, count: 50 },
      { stars: 2, percentage: 1, count: 12 },
      { stars: 1, percentage: 0, count: 4 },
    ],
    reviewsList: overrides.reviewsList || defaultReviews,
    instructorDetails: {
      name: base.instructor,
      avatar: base.avatar,
      specialty: instructorMeta.specialty,
      bio: instructorMeta.bio,
      rating: base.rating,
      reviewsCount: base.reviews,
      studentsCount: instructorMeta.students,
      coursesCount: instructorMeta.courses,
    },
  };
}
