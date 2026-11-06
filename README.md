

# Facturation
 
A web application for managing invoices, quotes and stock, built for an industrial client. Each user has one or more account types that decide which screens they can use.
 
## What it does
 
### Accounts and access
 
- Login with JWT. There are two roles: **admin** and **user**.
- The admin creates, edits and deletes user accounts and ticks any combination of types (A, B, C, D) for each user, for example A + B + D.
- A user with several types lands on the first of their screens and switches to the others with buttons in the top bar. Users with a single type see no buttons.
- Access is enforced twice: by protected routes in the frontend and by a type-check middleware in the backend, which lets a request through if the user has at least one of the allowed types.
### Type A: invoices and quotes
 
- Create invoices and quotes with lines (quantity, unit price excl. tax, discount, VAT per line) and automatic totals.
- Download documents as PDF and browse the history.
### Type B: articles
 
- Create an article with a code (letters and digits only, unique, forced to uppercase), a designation, a purchase price excl. tax, a sale price excl. tax and a VAT rate (0, 7, 13 or 19 %). The stock quantity is not entered when the article is created.
- List articles with a search by code or designation and a stock badge (red at zero, green otherwise).
- Delete an article together with its stock lines.
### Stock entries
 
- Record goods received: choose an existing article code (suggestions show each code with its designation), then enter the purchase price and the quantity.
- The quantity is added to the stock of the default location, "Dépôt principal", and the article's purchase price is updated as a weighted average.
### Type C: transfers between locations
 
- Stock is kept per article and per location.
- Create locations and move a quantity from one location to another. A transfer is refused if the source stock is insufficient, and it is undone if something fails midway.
- Browse the transfer history.
### Type D: loans
 
- Lend an item with a borrower, a quantity and an expected return date. The item leaves the stock.
- Mark a loan as returned to put the item back in stock. A loan cannot be returned twice.
## Access summary
 
| Type | Screen | Route |
| --- | --- | --- |
| Admin | User management | `/admin` |
| A | Invoices and quotes | `/invoices` |
| B | Articles | `/articles` |
| C | Transfers | `/transferts` |
| D | Loans | `/prets` |
 
## Tech stack
 
- **Backend:** Node.js, Express, MongoDB with Mongoose, JWT, bcryptjs, pdfkit
- **Frontend:** React, React Router, Tailwind CSS
## Project structure
 
```
backend/
  controllers/   request handling for each module
  middleware/    authentication and account-type check
  models/        Mongoose models (users, articles, stock, locations, transfers, loans, documents)
  routes/        API routes
frontend/
  src/
    components/  forms, navbar, protected routes
    pages/       list pages for each module
    context/     authentication context
    utils/       home page and allowed-screens logic
```
 
## Getting started
 
Prerequisites: Node.js and a MongoDB database (local or Atlas).
 
1. Create a `.env` file in `backend/`:
```
   MONGO_URI=mongodb://localhost:27017/<database>
   JWT_SECRET=<a long random string>
```
 
2. Install and start the backend:
```bash
   cd backend
   npm install
   npm run dev
```
 
3. Install and start the frontend in a second terminal:
```bash
   cd frontend
   npm install
   npm run dev
```
 
## Still to do
 
- Edit an existing article.
- Link invoices to articles and decrement the stock when an invoice is created.
- Alert for overdue loans and a history per article.
- Add the client's logo and stamp to the PDF documents.
- Deployment (MongoDB Atlas, backend, frontend).