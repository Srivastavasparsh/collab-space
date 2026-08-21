# Collab-Space

**🟢 Live Demo:** [collab-space-eight.vercel.app](https://collab-space-eight.vercel.app)

![Collab-Space Screenshot](./public/screenshot.png) 
*(Note: Replace the path above with the actual file path of your screenshot)*

**Collab-Space** is a high-performance, AI-powered collaborative workspace built for real-time document editing, seamless team synchronization, and intelligent content generation.

## ✨ Core Features
*   **Real-Time Multiplayer Editing:** Sub-millisecond latency document syncing powered by TipTap and Yjs.
*   **Generative AI Integration:** Embedded AI assistants utilizing the Google AI SDK to draft, edit, and expand content directly within the canvas.
*   **Robust State Management:** Complex UI state and real-time cursors handled efficiently across distributed clients.
*   **Secure Data Architecture:** Reliable database modeling and data persistence utilizing Prisma and PostgreSQL via Supabase.

## 🛠 Technical Stack
*   **Frontend Ecosystem:** Next.js 16 (App Router), React, Tailwind CSS, shadcn/ui.
*   **Backend & Database:** Prisma ORM, Supabase (PostgreSQL).
*   **Editor & Real-Time:** TipTap, Yjs, Y-TipTap.
*   **Artificial Intelligence:** Google AI SDK.

## 🚀 Local Setup & Installation

To run this project on your local machine, follow these steps:

**1. Clone the repository**
`git clone https://github.com/Srivastavasparsh/collab-space.git`
`cd collab-space`

**2. Install dependencies**
`npm install`

**3. Configure Environment Variables**
Create a `.env.local` file in the root directory and add your unique keys for Supabase, your database URL, and the Gemini API.

**4. Setup the Database**
`npx prisma generate`
`npx prisma db push`

**5. Start the development server**
`npm run dev`

## 👨‍💻 About the Author
Developed by Sparsh Srivastava. This collaborative workspace is part of a broader technical portfolio focusing on advanced web and AI applications, including:
*   **Local Rag AI researcher:** A retrieval-augmented generation application.
*   **SmartBank:** A microservices-based AI application.
*   **Smartcart-AI:** An iOS application featuring secure Firebase authentication.