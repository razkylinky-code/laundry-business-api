# Laundry Business API

## Project Overview

The Laundry Business API is a backend application designed to manage laundry services, customer accounts, laundry orders, and customer support through an AI-powered laundry assistant.

The application allows customers to register, log in, create and manage their laundry orders, and communicate with an AI assistant. It also provides administrative access for managing orders.

The API is built with Node.js, Express.js, and MongoDB.

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs
- OpenAI-compatible SDK for Gemini AI integration

## Installation and Setup

1. Clone or download the project.
2. Open the project folder in your terminal.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file in the project root and configure the following environment variables:

   ```env
   PORT=7000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   AI_API_KEY=your_gemini_api_key
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

   Alternatively, start the application using:

   ```bash
   npm start
   ```

The API runs at `http://localhost:7000`.

## API Endpoints

### Health Check

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Checks whether the API is running |

### Authentication

Base URL: `/api/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Register a new customer |
| POST | `/login` | Public | Log in a customer |
| GET | `/me` | Authenticated | Retrieve the logged-in user's profile |

### Laundry Orders

Base URL: `/api/orders`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/` | Public | Retrieve all orders |
| GET | `/:id` | Public | Retrieve a specific order |
| POST | `/` | Authenticated | Create a laundry order |
| PUT | `/:id` | Owner or Admin | Update an order |
| DELETE | `/:id` | Admin only | Delete an order |

### AI Laundry Assistant

Base URL: `/api/chat`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/` | Authenticated | Send a message to the AI assistant |
| GET | `/history` | Authenticated | Retrieve the customer's chat history |
| DELETE | `/history` | Authenticated | Clear the customer's chat history |

## Authentication and Authorization

Protected endpoints require a valid JWT Bearer token.

Passwords are hashed using bcryptjs before being stored in MongoDB.

Customers can update only their own laundry orders, while administrative privileges are required to delete orders.

The API uses authentication and authorization middleware to prevent unauthorized access.

## AI Assistant and Conversation Memory

The AI-powered laundry assistant helps customers with laundry-related questions, including washing and ironing, dry cleaning, garment care, and general service inquiries.

Customer conversations are stored in MongoDB. Previous messages are retrieved and included in subsequent AI requests to maintain conversation context.

Each customer's conversation history is associated with their account.

## Error Handling

The API handles common errors, including:

- Missing or invalid authentication tokens.
- Invalid MongoDB document IDs.
- Missing required order fields.
- Unauthorized access.
- Requests to unavailable routes.
- AI service failures and unavailable responses.

## Project Structure

The project currently uses the following root-level file structure:

- `app.js` – Main application entry point.
- `auth.js` – Authentication middleware.
- `adminOnly.js` – Administrator authorization middleware.
- `Users.js` – Authentication routes.
- `User.js` – User database model.
- `Orders.js` – Laundry order routes.
- `Order.js` – Laundry order database model.
- `chat.js` – AI assistant routes and conversation handling.
- `conversation.js` – Conversation database model.
- `.env` – Local environment variables (not included in submission).
- `.env.example` – Example environment configuration.
- `.gitignore` – Files excluded from Git.
- `package.json` – Project dependencies and scripts.
- `README.md` – Project documentation.

## Challenges and Solutions

One of the major challenges encountered during development was connecting the application to external services, including MongoDB Atlas and the Gemini AI API.

The MongoDB connection issue was resolved by troubleshooting DNS configuration. The AI integration also required troubleshooting provider timeouts and temporary service unavailability. A lighter Gemini model was used successfully to restore AI responses.

## Important Security Note

Never upload your `.env` file, API keys, database credentials, or JWT secrets to a public repository.

The `.env` file is excluded through `.gitignore`. Use `.env.example` to show the required environment variable names without exposing actual credentials.