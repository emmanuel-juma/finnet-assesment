# FINE Dashboard - User & Post Management System .

A full-stack web application built as part of the **FinnetTrust Technical Assessment** for the Full-Stack Developer role.

## Project Overview

This application allows users to:
- Browse a list of users
- View detailed user profiles
- Browse and create posts for specific users
- All interactions go through a custom RESTful backend API

## Features Implemented

### Backend API
- `GET /api/users` - List all users
- `GET /api/users/:userId` - Get single user details
- `GET /api/users/:userId/posts` - Get posts for a user
- `POST /api/users/:userId/posts` - Create new post with validation
- Proper error handling and HTTP status codes
- CORS enabled
- Data persisted in JSON files

### Frontend
- Clean, responsive UI with modern design
- User selection on homepage
- Dynamic profile pages
- Create posts with real-time updates
- Loading and error states
- Fully consumes custom backend API

## Tech Stack

- **Backend**: Node.js + Express
- **Frontend**: Vanilla HTML, CSS, JavaScript
- **Data Storage**: JSON files (with file system operations)
- **Styling**: Custom CSS with responsive design



## Project Structure

finnet-html/
├── server.js                 # Express backend
├── index.html
├── posts.html
├── profile.html
├── script.js                 # Frontend logic
├── styles.css
├── package.json
├── data/
│   ├── users.json
│   └── posts.json
└── README.md


## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)

### Installation & Run

1. Clone or download the repository
2. Navigate to project folder:
   ```bash
   cd finnet-html
3. Install your depenencies   
npm install

---Start your backend server with
node server.js

Open your browser and go to

http://localhost:3000/index.html

## Seeding Data
Sample users and posts are pre-loaded in the data/ folder. New posts are automatically saved.

## Design Decision
- Used vanilla JavaScript to keep the project lightweight and demonstrate core skills
- JSON file storage chosen for simplicity while meeting requirements
- Multi-page structure for clarity (can be upgraded to SPA later)
- Focused on clean code, good UX, and proper API integration

## Future Improvements

- Convert to React for better state management
- Add pagination and search
