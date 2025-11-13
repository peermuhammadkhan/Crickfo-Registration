🏏 IPM League – Cricket Tournament & Team Management App

A modern College & Academy Cricket League Management System, built with Loveable AI + Supabase, that allows users to create accounts, register their 15-member teams, schedule tournaments, manage matches, and track live scores.

This app is designed for colleges, universities, and academies to organize cricket tournaments easily with a professional look and smooth user experience.

🚀 Features
👤 Authentication & Accounts

User Sign-up & Login (email/password, Google login option).

Secure authentication with Supabase.

Admin dashboard with unique credentials.

🏏 Team Management

Each user can create one team (max 15 players).

Player roles: Batsman, Bowler, All-rounder, Wicketkeeper.

Profile editing (Name, Bio, Profile Image, Role, Team Affiliation).

🏆 Tournament Management

Admin can create tournaments with name, start date, and format.

Tournaments linked with registered teams.

Dashboard shows total tournaments created.

📅 Match Scheduling

Admin can schedule matches with teams, venue, and date.

Matches stored in Supabase.

Dashboard shows matches scheduled and matches completed.

🎮 Live Match System

Clicking “Start Match Live” opens a Live Match Page with:

Match info (Tournament name, Match No., Venue, Date).

Scoreboard panels for Team A & Team B.

Runs, Wickets, Overs input + Update buttons.

“LIVE” red badge to highlight active match.

“End Match” button to save result and mark match as completed.

“Back to Matches” button to return.

📊 Statistics

Leaderboards by Runs, Wickets, and Match Wins.

Team performance tracking across tournaments.

Past match reports with scorecards.

⚙️ Admin Panel

Manage Tournaments & Matches.

Quick Actions: Create Tournament, Schedule Match, View Matches.

Stylish and professional dashboard UI.

🛠️ Tech Stack

Frontend: Built with Loveable AI (React + Tailwind)

Backend: Supabase (Postgres Database + Auth)

Storage: Supabase Buckets (for profile pictures and assets)

Hosting: Loveable AI Deployment

📂 Project Structure
IPM-League/
│── src/               # App source code
│   ├── components/    # Reusable UI components
│   ├── pages/         # Pages (Login, Dashboard, Matches, etc.)
│   ├── services/      # Supabase integration
│   └── styles/        # Custom CSS / Tailwind config
│
│── public/            # Static assets
│── README.md          # Documentation (this file)

🔑 Admin Access

To access the Admin Panel, use the following demo credentials (update in production):

Username: LeagueMaster_Admin

Password: $3cUr3!Adm!nP@55_2025  (ab yeha tori bthawunga example ha je , khud file me sa nikal ka deklo)