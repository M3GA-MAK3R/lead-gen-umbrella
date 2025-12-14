# Railway Backend Deployment Guide

Deploy your Express backend to Railway for production services.

## Prerequisites

- Railway account (free tier available)
- GitHub repository with your backend code
- Backend code in `/backend` folder

## Setup Steps

### 1. Prepare Backend

```bash
# Ensure backend has proper package.json
cd backend
npm install --production

# Add start script to package.json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
```

### 2. Create Railway Project

1. Go to [railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your repository
5. Railway will detect Node.js automatically

### 3. Configure Environment Variables

In Railway dashboard, add these variables:

```bash
# Database
DATABASE_URL=postgresql://user:pass@host:port/dbname

# Typesense
TYPESENSE_HOST=your-typesense-host.com
TYPESENSE_PORT=443
TYPESENSE_PROTOCOL=https
TYPESENSE_API_KEY=your_production_key

# Security
JWT_SECRET=your_secure_jwt_secret
SESSION_SECRET=your_session_secret

# Services (optional)
OPENAI_API_KEY=sk_your_openai_key
STRIPE_SECRET_KEY=sk_live_your_stripe_key
```

### 4. Update Vercel Configuration

In your Vercel dashboard, set:

```bash
VITE_API_URL=https://your-app-name.railway.app/api
VITE_USE_API=true
```

### 5. Railway Configuration Files

Create `backend/railway.json`:

```json
{
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "npm start",
    "healthcheckPath": "/health"
  }
}
```

### 6. Health Check Endpoint

Ensure your backend has `/health` route:

```javascript
// backend/server.js
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
```

## Deployment Process

### Automatic Deployment

1. Push changes to GitHub
2. Railway automatically builds and deploys
3. Monitor build logs in Railway dashboard

### Manual Deployment

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Deploy
railway up
```

## Railway Features

- **Automatic HTTPS**: SSL certificates included
- **Custom Domains**: Add your domain in settings
- **Environment Variables**: Secure configuration
- **Logs**: Real-time application logs
- **Metrics**: Basic monitoring included

## Troubleshooting

### Build Failures

```bash
# Check logs in Railway dashboard
# Common issues:
# - Missing dependencies in package.json
# - Incorrect start command
# - Port binding (must use process.env.PORT)
```

### Database Connection

```javascript
// Use Railway's database URL
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});
```

### Environment Variables

```bash
# Debug environment variables
console.log('Available env vars:', Object.keys(process.env));
```

## Scaling

### Add More Instances

1. Go to Railway project settings
2. Adjust instance count
3. Railway handles load balancing

### Database Scaling

- Use Railway's managed PostgreSQL
- Or connect external database

## Cost

- **Free Tier**: $0/month (limited hours)
- **Hobby**: $5/month (more hours)
- **Pro**: $20/month (unlimited)

## Next Steps

1. Deploy backend to Railway
2. Update Vercel environment variables
3. Test API connectivity
4. Set up custom domains
5. Configure monitoring

## Support

- Railway Docs: <https://docs.railway.app/>
- Vercel Docs: <https://vercel.com/docs>
- GitHub Issues: Check repository issues

---

**Your backend will be available at: `https://your-app-name.railway.app`**
