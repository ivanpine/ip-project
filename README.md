# TerminalFlow Admin Dashboard

A responsive Angular-based admin dashboard for managing and monitoring transaction terminals (payment kiosks, POS systems, self-service machines).

## Features

- **Dashboard**: KPIs, charts, and recent transactions feed
- **Terminal Management**: View, create, edit, and delete terminals with search and filtering
- **Transactions**: Live transaction feed with filtering and CSV export
- **Alerts**: System alerts for offline terminals and failed transactions
- **Role-based UI**: Admin (full access) and Viewer (read-only) modes
- **Real-time Simulation**: Simulate transactions with automatic alert generation

## Tech Stack

- Angular 19 (latest)
- TypeScript
- RxJS for async operations and real-time simulation
- Angular Material + Tailwind CSS for UI
- Chart.js (via ng2-charts) for data visualization
- json-server + faker.js for mock backend API

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Generate mock data:
```bash
npm run generate-data
```

This will create a `db.json` file with sample terminals, transactions, and alerts.

### Running the Application

You need to run two servers:

1. **Start the mock backend server** (in one terminal):
```bash
npm run server
```
This starts json-server on `http://localhost:3000`

2. **Start the Angular development server** (in another terminal):
```bash
npm start
```
This starts the Angular app on `http://localhost:4200`

Open your browser and navigate to `http://localhost:4200`

## Project Structure

```
src/
├── app/
│   ├── components/          # Reusable components (Sidebar, Header)
│   ├── pages/               # Main page components
│   │   ├── dashboard/       # Dashboard with KPIs and charts
│   │   ├── terminals/       # Terminal management
│   │   ├── transactions/    # Transaction log
│   │   ├── alerts/          # Alerts feed
│   │   └── settings/        # Settings and role switcher
│   ├── services/            # Business logic services
│   │   ├── api.service.ts   # HTTP API calls
│   │   ├── state.service.ts # State management
│   │   └── simulation.service.ts # Transaction simulation
│   └── models/              # TypeScript interfaces
├── styles.css               # Global styles with Tailwind
└── index.html
```

## Available Scripts

- `npm start` - Start Angular development server
- `npm run build` - Build for production
- `npm run server` - Start json-server mock API
- `npm run generate-data` - Generate new mock data
- `npm test` - Run unit tests

## Features in Detail

### Dashboard
- Real-time KPI widgets (Total Transactions, Active Terminals, Failure Rate)
- Interactive charts (Line chart for transaction volume, Doughnut chart for terminal status)
- Recent transactions feed
- Simulation toggle to start/stop transaction generation

### Terminals
- View all terminals with status (Online/Offline/Maintenance)
- Create new terminals
- Edit terminal details
- Delete terminals
- Search and filter by name, location, or status
- Role-based access control (Admin can edit, Viewer is read-only)

### Transactions
- Live transaction feed
- Filter by date, terminal, status
- Expandable transaction details
- Export to CSV functionality

### Alerts
- Real-time alert feed
- Mark alerts as read
- Automatic alerts for offline terminals and failed transactions
- Severity-based color coding

### Settings
- Role switcher (Admin/Viewer)
- UI updates dynamically based on role

## Mock Backend

The application uses `json-server` as a mock REST API. The API endpoints are:

- `GET /terminals` - Get all terminals
- `GET /terminals/:id` - Get terminal by ID
- `POST /terminals` - Create terminal
- `PATCH /terminals/:id` - Update terminal
- `DELETE /terminals/:id` - Delete terminal
- `GET /transactions` - Get all transactions
- `POST /transactions` - Create transaction
- `GET /alerts` - Get all alerts
- `PATCH /alerts/:id` - Update alert

## Development

The project uses:
- **Standalone Components**: All components are standalone
- **RxJS Observables**: For reactive state management
- **Angular Material**: For UI components
- **Tailwind CSS**: For utility-first styling
- **TypeScript**: Strict typing throughout

## License

This project is for educational purposes.
