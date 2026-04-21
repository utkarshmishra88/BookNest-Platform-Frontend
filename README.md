# BookNest Platform - Frontend

Welcome to the frontend repository for the **BookNest Platform**! This is a modern, fast, and responsive user interface built to seamlessly connect with our microservices backend.

## 💻 Tech Stack

* **Framework:** React.js
* **Build Tool:** Vite
* **Styling:** CSS (Custom design system with modern UI/UX principles)
* **Deployment:** Vercel

## 🚀 Features

* **Authentication:** Secure login, registration, and OTP verification flows.
* **Product Discovery:** Dynamic book browsing, searching, and filtering.
* **E-Commerce Flow:** Comprehensive shopping cart, checkout, and payment integration.
* **User Dashboard:** Order history, digital wallet management, and wishlist functionality.
* **Responsive Design:** Fully optimized for desktop, tablet, and mobile devices.

## 🛠️ How to Run Locally

To get the frontend running on your local machine, follow these steps:

### 1. Install Dependencies
Ensure you have Node.js installed. Open your terminal in the root of the project and run:

npm install

### 2. Configure Environment Variables
Create a `.env` file in the root directory. You must point the frontend to your API Gateway URL. 

# If your backend is running locally via Docker Compose
VITE_API_BASE_URL=http://localhost:8080

### 3. Start the Development Server
Run the following command to start Vite's lightning-fast development server:

npm run dev

Open your browser and navigate to the URL provided in the terminal (usually `http://localhost:5173`) to view the app!
