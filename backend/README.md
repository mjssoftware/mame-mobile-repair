# Mobile Repair Dashboard API

## Base URL
`http://localhost:5000/api/v1`

## Endpoints

### Repairs
- `GET /repairs` - Get all repairs
- `GET /repairs/:id` - Get repair by ID
- `POST /repairs` - Create new repair
- `PUT /repairs/:id` - Update repair
- `DELETE /repairs/:id` - Delete repair
- `GET /repairs/dashboard/stats` - Get dashboard statistics

### Customers
- `GET /customers` - Get all customers
- `GET /customers/:id` - Get customer by ID
- `POST /customers` - Create new customer
- `PUT /customers/:id` - Update customer
- `DELETE /customers/:id` - Delete customer

### Reports
- `GET /reports/daily` - Get daily report
- `GET /reports/monthly/:year/:month` - Get monthly report
- `GET /reports/export/csv` - Export repairs to CSV

## Authentication (Optional)
Include JWT token in headers: