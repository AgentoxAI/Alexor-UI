<div align="center">

# Alexor Dashboard - Quick Start Guide

<img src="client/public/alexor_logo_bg.png" alt="Alexor Logo" width="400"/>

</div>

## 🚀 Quick Start

Get up and running with Alexor Dashboard in 5 minutes!

### Prerequisites

- Node.js 18+ or 20+
- npm 8+ or 9+
- Python 3.9+ (for backend)

### Local Development

```bash
# 1. Clone the repository
git clone <repository-url>
cd AgentoxDashboard

# 2. Install dependencies
npm install

# 3. Create environment file
echo "VITE_API_URL=http://127.0.0.1:5001" > .env.development

# 4. Start development server
npm run dev

# 5. Open browser
# Navigate to http://localhost:5000
```

### Production Deployment

```bash
# 1. Install dependencies
npm install

# 2. Create production environment file
echo "VITE_API_URL=https://yourdomain.com" > .env.production

# 3. Build the application
npm run build

# 4. Start production server with PM2
pm2 start npm --name "alexor-dashboard" -- start

# 5. Save PM2 configuration
pm2 save
pm2 startup
```

## 📁 Project Structure

```
AgentoxDashboard/
├── client/src/
│   ├── pages/              # 21 page components
│   ├── components/         # Reusable UI components
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utility functions
│   ├── config/             # Configuration files
│   └── App.tsx             # Main app component
├── server/                 # Backend API
├── .env.development        # Local environment
├── .env.production         # Production environment
└── package.json            # Dependencies
```

## 🔑 Key Concepts

### Authentication

All API requests require a Bearer token:

```typescript
import { fetchWithAuth } from '@/lib/api-utils';

// Automatically adds: Authorization: Bearer <token>
const response = await fetchWithAuth('/api/endpoint');
```

### Environment Variables

- **Local**: `VITE_API_URL=http://127.0.0.1:5001`
- **Production**: `VITE_API_URL=https://yourdomain.com`

### Protected Routes

Pages require authentication except:
- `/` (Landing)
- `/auth` (Login/Register)
- `/privacy-policy`
- `/terms-of-service`

## 🎯 Common Tasks

### Create a New Page

1. Create file in `client/src/pages/my-page.tsx`
2. Add route in `client/src/App.tsx`
3. Add navigation link (if needed)

### Make an API Call

```typescript
import { fetchWithAuth } from '@/lib/api-utils';
import { API_BASE_URL } from '@/config/api';

const response = await fetchWithAuth(`${API_BASE_URL}/api/endpoint`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
});
const result = await response.json();
```

### Add a New Component

```typescript
// client/src/components/MyComponent.tsx
export function MyComponent() {
  return <div>My Component</div>;
}

// Usage
import { MyComponent } from '@/components/MyComponent';
```

## 📚 Learn More

- [Full Documentation](./FRONTEND_DOCUMENTATION.md)
- [API Reference](./API_REFERENCE.md)
- [Component Guide](./COMPONENT_GUIDE.md)

## 🆘 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### API Connection Issues

- Check `.env.development` or `.env.production` file
- Verify backend is running
- Check CORS settings

## 🎉 You're Ready!

Start building with Alexor Dashboard. For detailed documentation, see [FRONTEND_DOCUMENTATION.md](./FRONTEND_DOCUMENTATION.md).
