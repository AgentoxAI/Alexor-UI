<div align="center">

# Alexor Dashboard

<img src="client/public/alexor_logo_bg.png" alt="Alexor Logo" width="400"/>

> **AI Voice Agent Platform - Open Source Frontend**

</div>

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.2.0-blue)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-7.1.9-purple)](https://vitejs.dev/)

<div align="center">
  <table>
    <tr>
      <td bgcolor="#f6f8fa" align="center">
        <a href="https://agentox.ai"><strong>Agentox AI</strong></a>
      </td>
      <td bgcolor="#f6f8fa" align="center">
        <a href="https://alexor.store"><strong>LIVE Alexor</strong></a>
      </td>
    </tr>
  </table>
</div>

Alexor Dashboard is a modern, feature-rich web application for managing AI voice agents, campaigns, contacts, and monitoring call analytics. Built with React, TypeScript, and Tailwind CSS.

## ✨ Features

- 🤖 **AI Voice Agent Management** - Create, configure, and deploy AI voice agents
- 📞 **Campaign Management** - Design and execute voice call campaigns
- 👥 **Contact Management** - Organize and manage contact lists with CSV import
- 📊 **Real-time Monitoring** - Track call logs and analytics with AI summaries
- 📚 **Knowledge Base** - Upload and manage AI training documents
- 📅 **Calendar Integration** - Google Calendar, Outlook, and Zoho integrations
- ☎️ **Twilio Integration** - Manage phone numbers and SIP trunks
- 🔐 **Secure Authentication** - Bearer token authentication with Google OAuth
- 🛡️ **Admin Tools** - Comprehensive audit logs with advanced filtering

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ or 20+
- npm 8+ or 9+
- Python 3.9+ (for backend)

### Local Development

```bash
# Clone the repository
git clone <repository-url>
cd AgentoxDashboard

# Install dependencies
npm install

# Create environment file
echo "VITE_API_URL=http://127.0.0.1:5001" > .env.development

# Start development server
npm run dev

# Open browser at http://localhost:5000
```

### Production Deployment

```bash
# Install dependencies
npm install

# Create production environment file
echo "VITE_API_URL=https://yourdomain.com" > .env.production

# Build the application
npm run build

# Start with PM2
pm2 start npm --name "alexor-dashboard" -- start
pm2 save
pm2 startup
```

## 📚 Documentation

- **[Complete Documentation](./FRONTEND_DOCUMENTATION.md)** - Comprehensive guide with architecture diagrams
- **[Quick Start Guide](./QUICK_START.md)** - Get started in 5 minutes
- **[API Reference](./API_REFERENCE.md)** - Complete API endpoint documentation

## 🏗️ Architecture

```
AgentoxDashboard/
├── client/src/
│   ├── pages/              # 21 page components
│   │   ├── dashboard.tsx
│   │   ├── agents.tsx
│   │   ├── campaigns.tsx
│   │   ├── contacts.tsx
│   │   ├── monitoring.tsx
│   │   ├── knowledge-base.tsx
│   │   ├── workflows.tsx
│   │   ├── settings.tsx
│   │   ├── audit-logs.tsx
│   │   └── ...
│   ├── components/         # Reusable UI components
│   │   ├── ui/            # 55 Shadcn UI components
│   │   └── layout/        # Layout components
│   ├── hooks/             # Custom React hooks
│   ├── lib/               # Utility functions
│   ├── config/            # Configuration files
│   └── App.tsx            # Main application
├── server/                # Backend API
└── package.json
```

## 🛠️ Technology Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.2.0 | UI Framework |
| TypeScript | 5.6.3 | Type Safety |
| Vite | 7.1.9 | Build Tool |
| Tailwind CSS | 4.1.14 | Styling |
| Wouter | 3.3.5 | Routing |
| TanStack Query | 5.60.5 | Data Fetching |
| Radix UI | Latest | UI Primitives |
| Shadcn UI | Latest | Component Library |

## 📖 Pages Overview

### Public Pages
- **Landing Page** (`/`) - Platform showcase
- **Authentication** (`/auth`) - Login/Register with Google OAuth
- **Privacy Policy** (`/privacy-policy`)
- **Terms of Service** (`/terms-of-service`)

### Protected Pages
- **Dashboard** (`/dashboard`) - Analytics and quick actions
- **Agents** (`/agents`) - AI voice agent management
- **Campaigns** (`/campaigns`) - Campaign creation and monitoring
- **Contacts** (`/contacts`) - Contact list management with CSV import
- **Monitoring** (`/monitoring`) - Call logs with AI status summaries
- **Knowledge Base** (`/knowledge-base`) - Document upload and management
- **Workflows** (`/workflows`) - Integration hub
- **Settings** (`/settings`) - Profile, API keys, billing
- **Audit Logs** (`/audit-logs`) - Admin-only API audit logs

### Integration Pages
- **Google Calendar** (`/workflows/google-calendar`)
- **Outlook Calendar** (`/workflows/outlook-calendar`)
- **Zoho CRM** (`/workflows/zoho`)
- **Twilio** (`/workflows/twilio`)

## 🔐 Authentication

All API requests use Bearer token authentication:

```typescript
import { fetchWithAuth } from '@/lib/api-utils';

// Automatically adds: Authorization: Bearer <token>
const response = await fetchWithAuth('/api/endpoint');
```

### Features:
- JWT token-based authentication
- Google OAuth integration
- Automatic token expiry handling
- Secure token storage in localStorage
- Auto-redirect on 401 errors

## 🌍 Environment Configuration

### Development
```env
VITE_API_URL=http://127.0.0.1:5001
```

### Production
```env
VITE_API_URL=https://yourdomain.com
```

## 📦 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (port 5000) |
| `npm run build` | Build production bundle |
| `npm start` | Start production server |
| `npm run check` | Run TypeScript type checking |

## 🎨 Component Library

Built with **Shadcn UI** - 55 accessible, customizable components:

- Buttons, Inputs, Selects, Tables
- Dialogs, Toasts, Alerts
- Forms, Checkboxes, Labels
- Cards, Tabs, Avatars
- Progress bars, Skeletons
- And many more...

## 📊 Key Features

### Agent Management
- Create and configure AI voice agents
- Assign knowledge bases
- Test agents with web calls
- Set inbound/outbound types

### Campaign Management
- Create targeted campaigns
- Schedule call times
- Track progress in real-time
- Manage campaign status

### Contact Management
- Create contact lists
- Import contacts via CSV
- Bulk operations
- Advanced filtering

### Monitoring & Analytics
- Real-time call logs
- AI-generated call summaries
- Duration and status tracking
- Searchable transcripts

### Admin Audit Logs
- Complete API request logging
- Advanced filtering (endpoint, method, status, time)
- Expandable request/response payloads
- Custom time range selection
- Pagination with customizable records per page

## 🔧 Development

### Adding a New Page

1. Create component in `client/src/pages/`
2. Add route in `client/src/App.tsx`
3. Add navigation link (if needed)

### Making API Calls

```typescript
import { fetchWithAuth } from '@/lib/api-utils';
import { API_BASE_URL } from '@/config/api';

const response = await fetchWithAuth(`${API_BASE_URL}/api/endpoint`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
});
```

## 🚢 Deployment

### Using PM2

```bash
# Start
pm2 start npm --name "alexor-dashboard" -- start

# Monitor
pm2 logs alexor-dashboard

# Restart
pm2 restart alexor-dashboard

# Stop
pm2 stop alexor-dashboard
```

### Using Nginx

See [FRONTEND_DOCUMENTATION.md](./FRONTEND_DOCUMENTATION.md#deployment) for Nginx configuration.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- TypeScript with strict typing
- Functional components with hooks
- Tailwind CSS for styling
- Absolute imports with `@/` prefix

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with [React](https://reactjs.org/)
- UI components from [Shadcn UI](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)

## 📞 Support

- **Documentation**: [FRONTEND_DOCUMENTATION.md](./FRONTEND_DOCUMENTATION.md)
- **API Reference**: [API_REFERENCE.md](./API_REFERENCE.md)
- **Quick Start**: [QUICK_START.md](./QUICK_START.md)
- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Email**: support@agentox.ai

## 🗺️ Roadmap

- [ ] Real-time WebSocket notifications
- [ ] Advanced analytics dashboard
- [ ] Multi-language support
- [ ] Mobile app (React Native)
- [ ] Voice agent marketplace
- [ ] Advanced AI training tools

---

**Made with ❤️ by the Alexor Team**

**Last Updated**: February 12, 2026 | **Version**: 1.0.0
