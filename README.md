Agent Management & Item Distribution Dashboard
A full-stack web application that allows admin users to manage agents, upload customer/item lists, and automatically distribute items among agents. Built with Next.js (React) for the frontend and Node.js + Express + MongoDB for the backend.
________________________________________
Features
Admin Dashboard
•	View all agents and their assigned items.
•	Add new agents with email, password, and mobile number (with country code support).
•	Delete agents. Upon deletion, associated items are reassigned automatically to remaining agents.
•	Upload CSV/XLSX files containing items/customers for distribution.
Authentication
•	Admin login with JWT-based authentication.
•	Secure password hashing using bcrypt.
Item Distribution
•	Supports CSV and Excel files (.csv, .xlsx, .xls).
•	Items are evenly distributed among available agents.
•	Validates file format and required columns (FirstName, Phone).
Notifications
•	Toast notifications for success/error messages.
•	Inline notifications for actions within the modal (adding agents).
________________________________________
Tech Stack
Frontend:
•	Next.js 13 (app/ directory)
•	React (with hooks)
•	Tailwind CSS
•	Toast notifications inside modals for a better user experience
Backend:
•	Node.js & Express.js
•	MongoDB & Mongoose
•	JWT authentication
•	Multer for file uploads
•	Bcrypt for password hashing

Backend Setup
1.	Clone the repository and navigate into the backend folder.
2.	Install dependencies using npm install.
3.	Create a .env file in the backend folder with the following variables:
o	MONGO_URI = your MongoDB connection string
o	JWT_SECRET = a secret key for JWT
o	PORT = the port you want the backend to run on (default 5000)
4.	Start the backend server using npm run dev. The backend will run at http://localhost:5000.
Frontend Setup
1.	Navigate into the frontend folder (usually client or frontend).
2.	Install dependencies using npm install.
3.	Start the frontend development server using npm run dev. The frontend will run at http://localhost:3000.
Make sure MongoDB is running before starting the backend, and the frontend will communicate with the backend at http://localhost:5000.

Usage
1.	Visit http://localhost:3000.
2.	Login as admin with your credentials.
3.	Add new agents using the modal form.
4.	Upload CSV/XLSX files to distribute items among agents.
5.	Delete agents — their items will automatically be reassigned.
________________________________________
API Endpoints
Auth
•	POST /api/auth/login — Admin login, returns JWT token.
Agents
•	GET /api/agents — List all agents (Admin only)
•	POST /api/agents — Add a new agent (Admin only)
•	DELETE /api/agents/:id — Delete an agent and reassign their items (Admin only)
Uploads / Distributed Items
•	POST /api/upload — Upload CSV/XLSX and distribute items
•	GET /api/upload — Fetch all distributed items with agent info
________________________________________
Validation & Constraints
•	Password: Minimum 6 characters.
•	Email: Must be valid format.
•	Mobile: Supports country code + 6–15 digits.
•	CSV/XLSX: Must contain FirstName and Phone columns.

Notes
•	Ensure MongoDB is running before starting the backend.
•	JWT token is stored in localStorage on login.
•	Frontend communicates with backend at http://localhost:5000.
•	Agent deletion will automatically reassign the items to remaining agents using a round-robin distribution.
________________________________________
Future Improvements
•	Add role-based access for agents to view only their assigned items.
•	Add pagination for large item lists.
•	Enhance UI with icons and charts for better visualization.
•	Add search and filter for agents and items.
