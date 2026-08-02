# Hobbit — Service & Skill Exchange

This is a minimal web app that implements a free exchange system where users earn "hobbit points" by offering services and spend them to request services from others.

Features:
- Register users
- Create service offers
- Request an offer (deducts points)
- Complete a request (awards points to the provider)

This is intentionally minimal to get you started. Next enhancements: authentication, persistent DB, payments-free escrow, moderation, search, profiles, email notifications, and UI improvements.

Run locally

1. Install Node.js (v16+).
2. In the repo root:
   npm install
   npm start
3. Open http://localhost:3000

API

- GET /api/state — full app state (users, offers, requests)
- POST /api/register { name }
- POST /api/offer { ownerId, title, description, price }
- POST /api/request { requesterId, offerId }
- POST /api/complete { requestId }

Data

Data is stored in data.json for this simple prototype.

License: MIT
