# SwiftGo Admin Panel

## Overview
A React-based admin panel for SwiftGo, a transportation/ride-sharing management system. This application provides administrative functionality for managing drivers, vehicles, customers, bookings, trips, routes, KYC documents, earnings analytics, driver settlements, packages, and SOS alerts.

## Project Structure
- `/src` - React source code
  - `/components` - Reusable UI components (Modal, Navbar, Sidebar)
  - `/pages` - Page components organized by feature
    - `/bankAccount` - Bank account management
    - `/booking` - Booking management with analytics charts and filters
    - `/customer` - Customer management
    - `/driver` - Driver management with delete functionality
    - `/earnings` - Revenue analytics dashboard with charts
    - `/homePage` - Dashboard/home page
    - `/kyc` - KYC document management
    - `/login` - Authentication
    - `/packages` - Subscription/package management
    - `/rideAnalysis` - Real-time ride monitoring dashboard
    - `/route` - Route management with analytics
    - `/settlement` - Driver settlement and payout management
    - `/sos` - SOS emergency alerts management
    - `/trip` - Trip management with analytics
    - `/user` - User management
    - `/vehicle` - Vehicle management
  - `/services` - API service layer
- `/public` - Static assets and HTML template

## Technology Stack
- React 19.1
- React Router DOM 7.6
- Axios for API calls
- Recharts for data visualization/analytics charts
- date-fns for date handling
- Create React App (react-scripts 5.0.1)

## Key Features

### Analytics & Finance
- **Earnings Dashboard**: Revenue analytics with charts showing daily/weekly/monthly trends, top drivers, revenue by location
- **Driver Settlements**: Payout management with commission settings, batch settlement processing
- **Ride Analysis**: Real-time ride monitoring, driver status tracking, ride reassignment

### Operations Management
- **Drivers**: Full CRUD with approval workflow, search/filter by status, delete capability for all statuses
- **Bookings**: Analytics charts (daily/weekly trends, status distribution), filters by status/date/driver/location
- **Trips**: Analytics with hourly distribution, status charts, filters by driver/route
- **Routes**: Popular routes analytics, active/inactive filtering

### Additional Features
- **Packages**: Subscription/package management with pricing, features, duration settings
- **SOS Alerts**: Emergency notification system with acknowledge/resolve workflow
- **KYC Management**: Document review and approval

## Development
- Run `npm start` to start the development server on port 5000
- Run `npm run build` to create a production build
- Run `npm test` to run tests

## Environment Variables
- `REACT_APP_LOGIN_EMAIL` - Default login email
- `REACT_APP_LOGIN_PASSWORD` - Default login password
- `PORT` - Server port (5000)
- `HOST` - Server host (0.0.0.0)

## Notes
- This is a frontend-only admin panel that connects to a backend API
- Authentication uses hardcoded credentials from environment variables
- Analytics charts currently display mock data - will populate with real data when backend endpoints are connected
- All new pages follow existing component patterns and use the shared Modal component

## Recent Changes (December 2024)
- Added Earnings analytics page with revenue charts and filters
- Added Driver Settlement page with commission management
- Added Ride Analysis real-time dashboard
- Added Packages/Subscriptions management
- Added SOS Alerts emergency notification system
- Enhanced Bookings, Trips, Routes pages with analytics charts and comprehensive filters
- Added driver deletion capability for all driver statuses
- Updated sidebar navigation with section groupings
