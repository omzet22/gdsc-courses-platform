# Deployment Guide for VPS (Hostinger)

This guide will help you deploy the GDSC Student Platform on your Hostinger VPS.

## Prerequisites

1. **VPS Access**: SSH access to your Hostinger VPS
2. **Domain (Optional)**: A domain name pointing to your VPS IP
3. **Basic Linux Knowledge**: Familiarity with command line

## Step 1: Connect to Your VPS

```bash
ssh root@your-vps-ip
# or
ssh username@your-vps-ip
```

## Step 2: Install Required Software

### Install Node.js 18+

```bash
# Using NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

### Install PostgreSQL

```bash
# Update package list
sudo apt update

# Install PostgreSQL
sudo apt install postgresql postgresql-contrib -y

# Start PostgreSQL service
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Set up PostgreSQL user and database
sudo -u postgres psql

# In PostgreSQL prompt:
CREATE DATABASE gdsc_platform;
CREATE USER gdsc_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE gdsc_platform TO gdsc_user;
\q
```

### Install PM2 (Process Manager)

```bash
sudo npm install -g pm2
```

### Install Nginx (Optional but Recommended)

```bash
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx
```

## Step 3: Upload Your Project

### Option A: Using Git (Recommended)

```bash
# Install Git if not installed
sudo apt install git -y

# Clone your repository
cd /var/www
sudo git clone your-repository-url gdsc-platform
cd gdsc-platform
```

### Option B: Using SCP

On your local machine:
```bash
scp -r . user@your-vps-ip:/var/www/gdsc-platform
```

## Step 4: Install Dependencies

```bash
cd /var/www/gdsc-platform
npm install --production
```

## Step 5: Configure Environment Variables

```bash
# Copy example env file
cp .env.example .env

# Edit .env file
nano .env
```

Update the following values:

```env
# Database (use the credentials you created)
DATABASE_URL=postgresql://gdsc_user:your_secure_password@localhost:5432/gdsc_platform

# JWT Secret (generate a strong random string)
JWT_SECRET=your_very_secure_random_string_here

# Server
PORT=3000
NODE_ENV=production

# Email (configure if you want email notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=noreply@yourdomain.com

# File Uploads
UPLOAD_DIR=./uploads
UPLOAD_URL=https://yourdomain.com/uploads

# Frontend
FRONTEND_URL=https://yourdomain.com
```

Generate JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Step 6: Initialize Database

```bash
# Create uploads directory
mkdir -p uploads
chmod 755 uploads

# Initialize database
npm run db:init

# (Optional) Seed with test data
npm run db:seed
```

## Step 7: Build the Application

```bash
npm run build
```

## Step 8: Start with PM2

```bash
# Start the application
pm2 start npm --name "gdsc-platform" -- start

# Save PM2 configuration
pm2 save

# Set up PM2 to start on boot
pm2 startup
# Follow the instructions shown
```

## Step 9: Configure Nginx (Optional)

Create Nginx configuration:

```bash
sudo nano /etc/nginx/sites-available/gdsc-platform
```

Add the following:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Redirect HTTP to HTTPS (after setting up SSL)
    # return 301 https://$server_name$request_uri;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location /uploads {
        alias /var/www/gdsc-platform/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/gdsc-platform /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## Step 10: Set Up SSL Certificate (Recommended)

Install Certbot:

```bash
sudo apt install certbot python3-certbot-nginx -y
```

Get SSL certificate:

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Certbot will automatically configure Nginx for HTTPS.

## Step 11: Firewall Configuration

```bash
# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow SSH (if not already allowed)
sudo ufw allow 22/tcp

# Enable firewall
sudo ufw enable
```

## Step 12: Verify Deployment

1. Visit `http://your-vps-ip:3000` or `https://yourdomain.com`
2. You should see the login page
3. Test with default accounts (if you seeded the database):
   - Admin: admin@gdsc.com / password123
   - Student: student@gdsc.com / password123

## Maintenance Commands

```bash
# View application logs
pm2 logs gdsc-platform

# Restart application
pm2 restart gdsc-platform

# Stop application
pm2 stop gdsc-platform

# View application status
pm2 status

# Monitor application
pm2 monit
```

## Troubleshooting

### Application won't start
- Check logs: `pm2 logs gdsc-platform`
- Verify database connection in `.env`
- Check if port 3000 is available: `netstat -tulpn | grep 3000`

### Database connection errors
- Verify PostgreSQL is running: `sudo systemctl status postgresql`
- Check database credentials in `.env`
- Test connection: `psql -U gdsc_user -d gdsc_platform`

### File upload issues
- Check uploads directory permissions: `chmod 755 uploads`
- Verify UPLOAD_DIR and UPLOAD_URL in `.env`

### Email not working
- For Gmail, use App Password (not regular password)
- Enable 2FA on Gmail first
- Generate App Password at: https://myaccount.google.com/apppasswords

## Security Recommendations

1. **Change default passwords** after first login
2. **Use strong JWT_SECRET** (32+ characters)
3. **Enable HTTPS** with SSL certificate
4. **Regular updates**: Keep Node.js and dependencies updated
5. **Backup database** regularly
6. **Monitor logs** for suspicious activity
7. **Use firewall** to restrict access
8. **Keep system updated**: `sudo apt update && sudo apt upgrade`

## Backup Strategy

### Database Backup

```bash
# Create backup
pg_dump -U gdsc_user gdsc_platform > backup_$(date +%Y%m%d).sql

# Restore backup
psql -U gdsc_user gdsc_platform < backup_20240101.sql
```

### Automated Backup Script

Create `/usr/local/bin/backup-gdsc.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/gdsc"
mkdir -p $BACKUP_DIR
pg_dump -U gdsc_user gdsc_platform > $BACKUP_DIR/gdsc_$(date +%Y%m%d_%H%M%S).sql
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
```

Make it executable and add to crontab:

```bash
chmod +x /usr/local/bin/backup-gdsc.sh
crontab -e
# Add: 0 2 * * * /usr/local/bin/backup-gdsc.sh
```

## Support

If you encounter issues:
1. Check PM2 logs: `pm2 logs gdsc-platform`
2. Check Nginx logs: `sudo tail -f /var/log/nginx/error.log`
3. Check system logs: `journalctl -u nginx`
4. Verify all environment variables are set correctly





