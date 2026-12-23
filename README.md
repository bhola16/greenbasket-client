# 🥬 GreenBasket-Client

### Fresh Groceries. Smart Shopping. Better Living.

**GreenBasket** is a modern, responsive, AI-powered grocery marketplace that connects customers with grocery store managers. Customers can explore grocery products, search and filter items, manage shopping carts, place orders, and receive intelligent shopping assistance through Google Gemini AI.

Store managers can manage their stores, grocery products, inventory, and customer orders. Administrators can manage user accounts, review store applications, monitor transactions, and analyze platform activities through a centralized dashboard.

The client application is built with **Next.js, React, TypeScript, Tailwind CSS, Better Auth, and shadcn/ui**, and communicates with a separate backend application.

---

## 🚀 Live Demo

**Live Website:** [https://greenbasket-client-mu.vercel.app/](https://greenbasket-client-mu.vercel.app/)

## 📂 GitHub Repositories

- **Client-side Repository:** [GreenBasket Client](https://github.com/bhola16/greenbasket-client)
- **Server-side Repository:** [GreenBasket Server](https://github.com/bhola16/GreenBasket-Server)

---

## ✨ Features

### 1. 🏠 Homepage

The homepage introduces GreenBasket and highlights its grocery shopping services.

- Attractive hero section with calls to action.
- Featured grocery products.
- Popular grocery categories.
- Special offers and discounted products.
- Why Choose GreenBasket section.
- How GreenBasket Works section.
- Call-to-action section.
- Responsive navigation and footer.
- Light and dark theme support.

### 2. 🛍️ Grocery Shop

Customers can explore grocery products from different stores.

- Browse available grocery products.
- Search products by name.
- Filter products by category.
- View product prices and discounts.
- View product availability.
- Explore store information.
- Access individual product details.
- Navigate products using pagination.
- Add products to the shopping cart.
- Responsive product grid.
- Product loading skeletons.

### 3. 🥦 Product Details

Each grocery product has a dedicated dynamic details page.

- View product images.
- View product name and category.
- Check original and discounted prices.
- View product unit and stock quantity.
- View store information.
- Check product availability.
- Select product quantity.
- Add products to the shopping cart.
- Purchase products using Buy Now.

Dynamic routing allows individual products to be accessed using their unique IDs.

### 4. 🛒 Shopping Cart

Authenticated customers can manage their grocery shopping carts.

- Add grocery products to the cart.
- View cart items.
- Update product quantities.
- Remove individual products.
- Calculate discounted product prices.
- View item subtotals.
- View the total shopping amount.
- Prevent duplicate cart entries.
- Validate product stock availability.
- Proceed to checkout.

### 5. 💳 Checkout and Payment

GreenBasket integrates Stripe Checkout for secure grocery payments.

- Shopping cart checkout.
- Buy Now checkout.
- Delivery information collection.
- Order summary.
- Product quantity and price calculation.
- Secure Stripe payment redirection.
- Payment success verification.
- Payment cancellation handling.
- Order confirmation.
- Payment status tracking.

**Supported Currency:** BDT (Bangladeshi Taka).

### 6. 👤 Customer Dashboard

Customers can manage their shopping and ordering activities.

- View customer dashboard statistics.
- View total orders.
- Monitor order status.
- View order history.
- View individual order information.
- Track payment status.
- Track product delivery status.
- Cancel eligible pending orders.
- Access the shopping cart.
- Manage personal profile information.

### 7. 📦 Order Tracking

Customers can monitor the progress of their grocery orders.

| Order Status | Description |
|---|---|
| PENDING | Order is awaiting confirmation |
| CONFIRMED | Order has been confirmed |
| PROCESSING | Grocery products are being prepared |
| READY_FOR_DELIVERY | Order is ready for delivery |
| OUT_FOR_DELIVERY | Order is on its way |
| CANCELLED | Order has been cancelled |

Customers can view order and payment information from their dashboard.

### 8. 🏪 Store Manager Dashboard

Store managers can manage their grocery stores, products, and customer orders.

- View manager dashboard statistics.
- Submit a new store application.
- View store application status.
- Update and resubmit rejected store applications.
- Add new grocery products.
- Upload and manage product images.
- Edit existing grocery products.
- Delete grocery products.
- Manage product prices and discounts.
- Manage product stock quantities.
- Monitor product availability.
- View incoming customer orders.
- Update product order status.
- Monitor sales and store activities.
- Request account activation when inactive.

Managers must have an approved store before managing grocery products.

### 9. 📊 Admin Dashboard

Administrators can manage and monitor the entire GreenBasket platform.

- View overall platform statistics.
- Monitor total customers and store managers.
- Monitor total stores and grocery products.
- Monitor total customer orders.
- View pending and out-for-delivery orders.
- View total revenue.
- Manage customer accounts.
- Manage store manager accounts.
- Manage administrator accounts.
- Activate and deactivate user accounts.
- Review manager activation requests.
- Approve or reject activation requests.
- Review store applications.
- Approve or reject store applications.
- Monitor payment transactions.
- View dashboard analytics and charts.

### 10. 🤖 GreenBasket AI Assistant

GreenBasket includes an intelligent shopping assistant powered by Google Gemini AI.

- Provide personalized grocery recommendations.
- Answer shopping-related questions.
- Recommend available grocery products.
- Suggest products based on customer requirements.
- Consider product prices and discounts.
- Provide product information.
- Provide shopping cart assistance.
- Maintain conversational context.
- Display recommended products with direct product links.
- Allow customers to add recommended products to their cart.
- Provide an interactive chat interface.

The AI assistant uses actual marketplace product information to generate relevant recommendations.

**AI Model:** Google Gemini.

The assistant is available exclusively to authenticated customers.

### 11. 🔐 Authentication and Authorization

GreenBasket uses Better Auth for authentication and session management.

- Email and password registration.
- Email and password sign-in.
- Google OAuth authentication.
- JWT authentication support.
- Session management.
- Role-based access control.
- Protected dashboard routes.
- Authentication-based redirection.
- Active and inactive account management.
- Customer and manager registration options.

**Supported User Roles:**

| Role | Access |
|---|---|
| Customer | Shopping, cart, checkout, orders, AI assistant |
| Manager | Store, products, inventory, orders, dashboard |
| Admin | User management, store approval, analytics, transactions |

### 12. 👤 User Profile

Authenticated users can access their profile information.

- View personal information.
- View profile image.
- View email address.
- View account role.
- View account status.
- Access role-specific dashboard.
- Sign out of the application.

### 13. 🎨 User Interface

- Fully responsive design.
- Light and dark theme support.
- Interactive animations using Framer Motion.
- Reusable shadcn/ui components.
- Responsive dashboard layouts.
- Loading indicators and skeleton screens.
- Toast notifications using Sonner.
- Custom error and not-found pages.
- Interactive dashboard charts.
- Mobile-friendly navigation.
- Modern product cards and filters.

---

## 🛠️ Technology Stack

### Frontend

- **Next.js 16** – React framework and application routing.
- **React 19** – User interface development.
- **TypeScript** – Static typing and maintainable code.
- **Tailwind CSS 4** – Styling and responsive layouts.
- **Framer Motion** – Animations and transitions.
- **React Compiler** – React optimization.

### Authentication and Form Handling

- **Better Auth** – Authentication and session management.
- **MongoDB Adapter** – Authentication database integration.
- **React Hook Form** – Form handling.
- **Zod** – Schema validation.
- **@hookform/resolvers** – Form validation integration.
- **JWT** – Token-based authentication.

### API and Service Integration

- **Fetch API** – Backend API communication.
- **Axios** – HTTP client.
- **Stripe Checkout** – Grocery payment integration.
- **Google Gemini AI** – Intelligent shopping assistant.
- **Cloudinary** – Product image storage integration.

### UI Libraries and Utilities

- **shadcn/ui** – Reusable UI components.
- **Base UI** – Accessible UI primitives.
- **Lucide React** – Icons.
- **React Icons** – Additional icon library.
- **Sonner** – Toast notifications.
- **next-themes** – Theme management.
- **Recharts** – Dashboard charts and analytics.
- **Swiper** – Interactive sliders.
- **Redux Toolkit** – State management utilities.
- **TanStack Query** – Server-state management utilities.
- **date-fns** – Date formatting and manipulation.

---

## 📁 Project Structure

```text
greenbasket-client/
│
├── public/
│   └── images/
│       ├── gemini.png
│       ├── greenBasket.png
│       ├── greenBasket2.png
│       └── hero/
│
├── src/
│   │
│   ├── app/
│   │   ├── api/
│   │   │   └── auth/
│   │   │       └── [...all]/
│   │   │           └── route.ts
│   │   │
│   │   ├── dashboard/
│   │   │   ├── admin/
│   │   │   │   ├── managers/
│   │   │   │   ├── store-applications/
│   │   │   │   ├── transactions/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── customer/
│   │   │   │   ├── cart/
│   │   │   │   ├── checkout/
│   │   │   │   │   ├── success/
│   │   │   │   │   └── cancel/
│   │   │   │   ├── orders/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── manager/
│   │   │   │   ├── add-product/
│   │   │   │   ├── my-store/
│   │   │   │   ├── orders/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── layout.tsx
│   │   │   ├── loading.tsx
│   │   │   └── page.tsx
│   │   │
│   │   ├── login/
│   │   ├── register/
│   │   ├── profile/
│   │   ├── shop/
│   │   │   ├── [id]/
│   │   │   └── page.tsx
│   │   │
│   │   ├── error.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── loading.tsx
│   │   ├── not-found.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── dashboard/
│   │   ├── home/
│   │   ├── providers/
│   │   ├── shared/
│   │   ├── shop/
│   │   └── ui/
│   │
│   ├── lib/
│   │   ├── admin/
│   │   ├── customer/
│   │   ├── manager/
│   │   ├── api-fetch.ts
│   │   ├── auth-api.ts
│   │   ├── auth-client.ts
│   │   ├── auth.ts
│   │   ├── get-token.ts
│   │   └── shop-product-api.ts
│   │
│   └── proxy.ts
│
├── .gitignore
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
└── README.md
```

---

## ⚙️ Installation and Setup

Follow these steps to run the GreenBasket client application locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) (LTS recommended).
- npm.
- Git.
- MongoDB or MongoDB Atlas.
- Google OAuth credentials.
- A configured GreenBasket backend application.

### 1. Clone the Repository

```bash
git clone https://github.com/bhola16/greenbasket-client.git
```

### 2. Navigate to the Project Directory

```bash
cd greenbasket-client
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

```env
# Frontend URL
NEXT_PUBLIC_FRONTEND_URL=http://localhost:3000

# Backend API
NEXT_PUBLIC_API_URL=http://localhost:5000

# MongoDB Configuration
MONGODB_URI=your_mongodb_connection_string

# Better Auth Configuration
BETTER_AUTH_SECRET=your_better_auth_secret

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### Environment Variable Description

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_FRONTEND_URL` | Base URL of the GreenBasket client |
| `NEXT_PUBLIC_API_URL` | Base URL of the backend application |
| `MONGODB_URI` | MongoDB connection string for authentication |
| `BETTER_AUTH_SECRET` | Secret key for Better Auth |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |

**Important:**

- Replace all placeholder values with your actual credentials.
- Configure Google OAuth callback URLs for your application.
- Ensure the backend application is running.
- Never commit `.env.local` or expose private credentials.
- Variables prefixed with `NEXT_PUBLIC_` are accessible to the browser.

### 5. Run the Development Server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

---

## 📜 Available Scripts

The following scripts are available in `package.json`:

| Command | Description |
|---|---|
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Builds the application for production |
| `npm run start` | Starts the production server |
| `npm run lint` | Runs ESLint to check code quality |

---

## 🧭 Application Routes

### Public Routes

| Route | Description |
|---|---|
| `/` | Homepage |
| `/shop` | Browse grocery products |
| `/login` | User login |
| `/register` | User registration |

### Protected Routes

| Route | Description |
|---|---|
| `/shop/[id]` | Individual product details |
| `/profile` | User profile |
| `/dashboard` | Role-based dashboard |

### Customer Routes

| Route | Description |
|---|---|
| `/dashboard/customer` | Customer dashboard |
| `/dashboard/customer/cart` | Shopping cart |
| `/dashboard/customer/orders` | Customer order history |
| `/dashboard/customer/checkout` | Checkout page |
| `/dashboard/customer/checkout/success` | Payment success page |
| `/dashboard/customer/checkout/cancel` | Payment cancellation page |

### Manager Routes

| Route | Description |
|---|---|
| `/dashboard/manager` | Manager dashboard |
| `/dashboard/manager/my-store` | Store management |
| `/dashboard/manager/add-product` | Add grocery product |
| `/dashboard/manager/orders` | Manage customer orders |

### Admin Routes

| Route | Description |
|---|---|
| `/dashboard/admin` | Admin dashboard |
| `/dashboard/admin/managers` | User and manager management |
| `/dashboard/admin/store-applications` | Review store applications |
| `/dashboard/admin/transactions` | Monitor payment transactions |

---

## 🔑 Authentication and Data Flow

GreenBasket uses Better Auth for authentication and session management.

The authentication system supports:

- Email and password registration.
- Email and password sign-in.
- Google OAuth sign-in.
- JWT token generation and retrieval.
- Session management.
- Role-based access control.
- Account status management.

The client application communicates with the backend for:

- Grocery product information.
- Store management.
- Shopping cart operations.
- Customer orders.
- Manager operations.
- Administrative operations.
- Payment processing.
- AI shopping assistance.

### Authentication Flow

```text
User registers or logs in
           |
           v
Better Auth authenticates the user
           |
           v
User session is established
           |
           v
Client retrieves JWT token
           |
           v
Authenticated requests are sent
           |
           v
Backend verifies user permissions
           |
           v
Role-specific dashboard is displayed
```

The Next.js proxy protects dashboard, profile, and individual product detail routes.

---

## 💳 Payment Integration

GreenBasket uses Stripe Checkout to process grocery payments.

### Payment Flow

1. A customer selects grocery products.
2. The customer adds products to the shopping cart or selects Buy Now.
3. The customer provides delivery information.
4. The client requests a Stripe Checkout session.
5. The customer is redirected to Stripe Checkout.
6. The customer completes the payment.
7. The customer returns to the success or cancellation page.
8. The success page verifies the payment through the backend.
9. The customer can track the order from the dashboard.

### Payment Features

- Secure Stripe Checkout.
- Shopping cart checkout.
- Buy Now checkout.
- Payment verification.
- Payment cancellation handling.
- Order and payment status tracking.

---

## 🤖 AI Shopping Assistant

GreenBasket integrates Google Gemini AI to improve the grocery shopping experience.

### AI Assistant Workflow

1. An authenticated customer opens the AI assistant.
2. The customer sends a shopping-related message.
3. The client sends the message and conversational context to the backend.
4. The backend retrieves relevant marketplace information.
5. Gemini generates a contextual response.
6. The client displays the response and recommended products.
7. The customer can explore or add recommended products to the cart.

### AI Assistant Features

- Intelligent product recommendations.
- Product price and discount information.
- Grocery shopping assistance.
- Shopping cart context.
- Conversational chat history.
- Interactive product links.
- Add-to-cart functionality.
- Customer-specific chat history.

The assistant is hidden for unauthenticated users, managers, and administrators.

---

## 🖼️ Product Image Management

GreenBasket supports product image management for store managers.

- Upload product images.
- Preview selected images.
- Display grocery product images.
- Update existing product images.
- Support remote image URLs.
- Optimized image rendering using Next.js Image.

The application uses Cloudinary for image storage integration.

---

## 🌙 Theme Support

GreenBasket supports both light and dark themes through `next-themes`.

The theme provider is configured in:

```text
src/components/providers/theme-provider.tsx
```

The global application layout wraps the application with the theme provider.

Users can switch between light and dark themes using the theme toggle component.

---

## 📊 Dashboard Analytics

GreenBasket provides role-specific dashboard analytics using Recharts and reusable UI components.

### Customer Analytics

- Total orders.
- Order status information.
- Payment information.

### Manager Analytics

- Total products.
- Available products.
- Unavailable products.
- Total orders.
- Pending orders.
- Completed orders.
- Sales information.

### Admin Analytics

- Total customers.
- Total store managers.
- Total stores.
- Total products.
- Total orders.
- Pending orders.
- Out-for-delivery orders.
- Total revenue.

---

## 🔄 Loading and Error Handling

GreenBasket provides dedicated loading and error states throughout the application.

- Global loading screen.
- Dashboard loading screen.
- Product grid skeleton.
- Admin dashboard skeleton.
- Profile loading skeleton.
- Custom error page.
- Custom not-found page.
- API error messages.
- Retry functionality.
- Success and error toast notifications.

---

## 🚀 Deployment

The client application is deployed using **Vercel**.

**Live URL:** [https://greenbasket-client-mu.vercel.app/](https://greenbasket-client-mu.vercel.app/)

### Deploy Your Own Instance

1. Push the client project to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables in Vercel Project Settings.
4. Set `NEXT_PUBLIC_FRONTEND_URL` to your deployed frontend URL.
5. Set `NEXT_PUBLIC_API_URL` to your deployed backend URL.
6. Configure MongoDB and Better Auth credentials.
7. Configure Google OAuth credentials and callback URLs.
8. Update the backend's allowed frontend origin.
9. Deploy the application.
10. Test authentication, shopping, checkout, and dashboard functionality.

### Production Environment Variables

```env
NEXT_PUBLIC_FRONTEND_URL=https://greenbasket-client-mu.vercel.app
NEXT_PUBLIC_API_URL=https://greenbasket-server-eight.vercel.app

MONGODB_URI=your_mongodb_connection_string
BETTER_AUTH_SECRET=your_better_auth_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

**Important:** Ensure that the backend, authentication callback URLs, and payment configuration are correctly configured for the production domain.

---

## 🐛 Troubleshooting

### Backend API Connection Error

- Check whether the backend server is running.
- Verify `NEXT_PUBLIC_API_URL`.
- Check the Next.js rewrite configuration.
- Ensure the backend accepts requests from the client domain.

### Authentication Problems

- Verify `NEXT_PUBLIC_FRONTEND_URL`.
- Check `MONGODB_URI`.
- Verify `BETTER_AUTH_SECRET`.
- Confirm Google OAuth credentials and callback configuration.
- Ensure the client and server authentication configurations are compatible.

### JWT Verification Error

- Check whether the authentication session is active.
- Verify JWT token availability.
- Ensure the backend can access the client's JWKS endpoint.
- Check the frontend URL configured on the backend.

### Product Images Not Loading

- Verify the product image URL.
- Check the Cloudinary image configuration.
- Verify the remote image configuration in `next.config.ts`.
- Inspect browser network requests.

### Stripe Payment Error

- Verify the backend Stripe configuration.
- Check Stripe API credentials.
- Confirm payment success and cancellation URLs.
- Verify Stripe webhook configuration.

### AI Assistant Not Responding

- Verify the backend Gemini AI configuration.
- Check the Gemini API key.
- Ensure the user is logged in as a customer.
- Check backend logs and API usage limits.

### Products or Orders Not Loading

- Verify that the backend application is available.
- Check authentication and JWT token availability.
- Verify the user's role and account status.
- Inspect browser console and network requests.

### Dashboard Access Denied

- Verify the user's assigned role.
- Check the user's account status.
- Ensure the authentication session is valid.
- Sign in again if the session has expired.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

If you want to contribute:

1. Fork the repository.
2. Create a new branch.
3. Make your changes.
4. Test the application.
5. Commit and push your changes.
6. Open a Pull Request.

---

## 👨‍💻 Author

**Bholanath Bala**

Full-Stack Developer | AI Engineer | Machine Learning Researcher

Khulna University, Bangladesh

- **GitHub:** [@bhola16](https://github.com/bhola16)
- **LinkedIn:** [Bholanath Bala](https://www.linkedin.com/in/bholanath-bala16/)
- **Portfolio:** [bholanath.vercel.app](https://bholanath.vercel.app/)
- **Client Repository:** [GreenBasket Client](https://github.com/bhola16/greenbasket-client)
- **Server Repository:** [GreenBasket Server](https://github.com/bhola16/GreenBasket-Server)
- **Live Website:** [GreenBasket](https://greenbasket-client-mu.vercel.app/)

---

## 📄 License

This project was developed for educational, portfolio, and practical software development purposes.

---

<p align="center">
  Made with ❤️ for smarter grocery shopping.
  <br />
  <strong>🥬 GreenBasket — Fresh Groceries. Smart Shopping. Better Living.</strong>
</p>