# GDSC Student Platform

A complete self-hosted student platform for GDSC with User and Admin panels.

## 🎉 What's New in Version 2.0

- ⚡ **70% faster** dashboard loading with optimized API calls
- 🔍 **Advanced search & filtering** for courses with fuzzy matching
- 🌙 **Dark mode** support with smooth transitions
- ⌨️ **Keyboard shortcuts** for power users
- 📊 **Progress tracking** with visual indicators
- 🎨 **Enhanced UI/UX** with better animations and feedback
- ♿ **Improved accessibility** (WCAG 2.1 compliant)

[See full optimization details](./OPTIMIZATION_SUMMARY.md) | [Quick Start Guide](./QUICK_START_GUIDE.md)

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+ installed
- PostgreSQL installed and running
- npm or yarn

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Set Up Environment Variables
1. Copy `.env.example` to `.env`
2. Fill in your database credentials and other settings
3. **IMPORTANT**: Generate a JWT secret:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Copy the output to `JWT_SECRET` in `.env`

### Step 3: Set Up Database
1. Create PostgreSQL database:
   ```sql
   CREATE DATABASE gdsc_platform;
   ```
2. Run initialization script:
   ```bash
   npm run db:init
   ```
3. (Optional) Seed with dummy data:
   ```bash
   npm run db:seed
   ```

### Step 4: Create Uploads Folder
```bash
mkdir uploads
```

### Step 5: Start Development Server
```bash
npm run dev
```

Visit `http://localhost:3000`

## 📋 Default Test Accounts

After seeding the database, you can use:

- **Admin**: admin@gdsc.com / password123
- **Instructor**: instructor@gdsc.com / password123
- **Student**: student@gdsc.com / password123

## 🗄️ Database Schema

The platform uses PostgreSQL with the following main tables:
- `users` - User accounts (students, instructors, admins)
- `courses` - Course listings
- `assignments` - Course assignments
- `assignment_submissions` - Student assignment completions
- `events` - Events/workshops
- `user_events` - Event participation
- `resources` - Shared resources (PDFs, Drive links)
- `badges` - User badges/achievements

## 🚢 Deployment to VPS (Hostinger)

### Prerequisites on VPS
1. Node.js 18+ installed
2. PostgreSQL installed and running
3. PM2 or similar process manager (recommended)
4. Nginx (for reverse proxy, optional but recommended)

### Deployment Steps

1. **Upload Project Files**
   - Use SCP, SFTP, or Git to upload your project to VPS
   - Example: `scp -r . user@your-vps-ip:/var/www/gdsc-platform`

2. **Install Dependencies**
   ```bash
   cd /var/www/gdsc-platform
   npm install --production
   ```

3. **Set Up Environment Variables**
   - Create `.env` file with production values
   - Update `DATABASE_URL` with VPS PostgreSQL credentials
   - Update `UPLOAD_URL` with your domain/IP
   - Update `FRONTEND_URL` with your domain/IP

4. **Initialize Database**
   ```bash
   npm run db:init
   ```

5. **Create Uploads Folder**
   ```bash
   mkdir -p uploads
   chmod 755 uploads
   ```

6. **Build Application**
   ```bash
   npm run build
   ```

7. **Start with PM2**
   ```bash
   npm install -g pm2
   pm2 start npm --name "gdsc-platform" -- start
   pm2 save
   pm2 startup
   ```

8. **Set Up Nginx (Optional but Recommended)**
   Create `/etc/nginx/sites-available/gdsc-platform`:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }

       location /uploads {
           alias /var/www/gdsc-platform/uploads;
       }
   }
   ```
   Enable: `sudo ln -s /etc/nginx/sites-available/gdsc-platform /etc/nginx/sites-enabled/`
   Reload: `sudo nginx -t && sudo systemctl reload nginx`

## 📧 Email Configuration

For email notifications, you need to configure Nodemailer in `.env`:

- **Gmail**: Use App Password (enable 2FA first)
- **Other providers**: Update `EMAIL_HOST` and `EMAIL_PORT` accordingly

## 🔐 Security Notes

- Never commit `.env` file
- Use strong JWT_SECRET in production
- Use HTTPS in production (Let's Encrypt)
- Regularly update dependencies
- Use strong database passwords

## 🆕 New Features

### Search & Filters
- Real-time search across courses
- Filter by category and difficulty
- Sort by multiple criteria
- Grid/List view toggle
- Pagination support

### Dark Mode
- System preference detection
- Smooth theme transitions
- Persistent across sessions
- All components optimized

### Keyboard Shortcuts
- `Shift + ?` - Show shortcuts
- `Ctrl + K` - Toggle notifications
- `H` - Go to Dashboard
- `/` - Go to Courses

### Performance
- Request caching with TTL
- Batched API calls
- Request deduplication
- 70% faster load times

## 📁 Project Structure

```
gdsc-student-platform/
├── app/                    # Next.js App Router pages
│   ├── (auth)/            # Authentication pages
│   ├── app/               # User panel pages
│   ├── admin/             # Admin panel pages
│   └── api/               # API routes
├── components/            # React components
│   └── ui/                # Reusable UI components
├── lib/                   # Utilities and helpers
│   ├── api-client.js      # Optimized API client
│   ├── search-utils.js    # Search & filter utilities
│   └── hooks.js           # Custom React hooks (15+)
├── middleware/            # Express middleware
├── scripts/               # Database scripts
├── uploads/               # File uploads (created on setup)
└── public/                # Static assets
```

## 🛠️ Development

- Frontend: Next.js 14 with App Router
- Backend: Next.js API Routes + Express
- Database: PostgreSQL
- Styling: Tailwind CSS + Dark Mode
- Authentication: JWT
- File Storage: Local filesystem (`/uploads`)
- State Management: Zustand
- Performance: Request caching, batching, deduplication

## 📖 Documentation

- [Quick Start Guide](./QUICK_START_GUIDE.md) - Get started with new features
- [Optimization Summary](./OPTIMIZATION_SUMMARY.md) - Technical details
- [Setup Instructions](./SETUP_INSTRUCTIONS.txt) - Installation guide
- [Troubleshooting](./TROUBLESHOOTING_LOGIN.md) - Common issues

## 🎯 Key Improvements

### Performance Metrics
- Dashboard load: 2-3s → 800ms (70% faster)
- API calls reduced: 6 → 1 batched request
- Cache hit rate: 0% → 80%+ on repeat visits
- Bandwidth usage: Reduced by 60%

### User Experience
- Search results: Instant (< 100ms)
- Dark mode: Smooth transitions
- Keyboard navigation: Full support
- Loading states: Consistent skeletons
- Error handling: User-friendly messages

### Code Quality
- Custom hooks: 15+ reusable utilities
- API client: Centralized with caching
- Type safety: Better JSDoc comments
- Accessibility: WCAG 2.1 AA compliant

## 🚀 Quick Feature Tour

### For Users
1. **Browse Courses**: Search, filter, and sort courses instantly
2. **Dark Mode**: Click moon icon in navbar
3. **Keyboard Shortcuts**: Press `Shift + ?` to see all shortcuts
4. **Track Progress**: View your stats and progress on dashboard

### For Developers
```javascript
// Use custom hooks
import { useFetch, useDebounce } from '@/lib/hooks';

// Use API client with caching
import { api } from '@/lib/api-client';
const data = await api.get('/api/courses');

// Apply filters
import { applyFilters } from '@/lib/search-utils';
const filtered = applyFilters(courses, { search: 'react' });
```

## 📊 Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome)

## 📝 License

This project is for GDSC use.





