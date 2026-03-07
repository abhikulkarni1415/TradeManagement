# Trade Management Dashboard

React + Vite dashboard for managing three deal types:

- Company deals
- JCB deals
- Transport deals

## Stack

- React (Vite)
- Material UI (MUI) + DataGrid
- React Context API for global state
- lucide-react for icons
- xlsx for Excel export

## Core Logic

- Company Remaining:
	- `Remaining = (Weight × Rate) - Advance`
- JCB/Transport Balance:
	- `Current_Balance = Initial_Balance - Σ(Entry_Amounts)`

All monetary values are displayed in Indian Rupees (₹ / INR).

Each JCB/Transport entity maintains an initial balance and auto-updates the remaining balance whenever a new entry is added.

## Features

- Sidebar navigation: Dashboard, Company, JCB, Transport
- Dashboard summary cards:
	- Total Outstanding Balance
	- Total Trips
- Company module:
	- CRUD operations
	- Auto-calc total cost and remaining
	- Filter by date range and company name
	- Export filtered data to Excel
- JCB and Transport modules:
	- Add entities with initial balance
	- Add dated work entries with amount and description
	- Auto-calculated updated balances
	- Filter entries by date range and entity name

## Folder Structure

```
src/
	context/
	components/
	hooks/
	utils/
	pages/
```

## Run

```bash
npm install
npm run dev
```

Run desktop mode (Electron):

```bash
npm run dev:desktop
```

Build for production:

```bash
npm run build
```

Build Windows installer (`.exe`):

```bash
npm run build:desktop
```

## Login Security

- Desktop app requires login before opening Dashboard and modules.
- Logout is available in the top-right app bar.
- Default credentials (first run):
	- Username: `admin`
	- Password: `admin123`

## Desktop Data Location

When running as desktop app, data is stored in its own folder structure:

- Base folder:
	- `%USERPROFILE%\Documents\Twarita Enterprises\TradeManagement`
- Data file:
	- `data\trade-data.json`
- Auth config:
	- `config\auth.json`
- Logs folder:
	- `logs\`

This keeps data outside browser storage and available as a normal folder on the machine.
