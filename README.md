# Tv Show Advisor

A simple TV show discovery app built with React, TypeScript and Vite.
Search for shows, explore recommendations and view ratings powered by The Movie Database (TMDB) API.

## 🚀 Tech Stack

- React
- TypeScript
- Vite
- MUI (Material UI)
- Axios
- React Toastify

## 🎮 Features

- Search TV shows by title
- Fetch popular shows on load
- Show recommendations
- Star rating display

## 🛠 Run locally

- `npm install`
- Create a file in the root named .env.local
- Add your TMDB API key in the .env.local file: VITE_API_KEY_PARAM=your_api_key_here
- You can get an API key from: https://www.themoviedb.org/settings/api
- `npm run start`

## 🧪 Tests

Tests use Vitest and React Testing Library. The TMDB service is mocked, so no API key is needed.

- `npm test` run once
- `npm run test:watch` watch mode
