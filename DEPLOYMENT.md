# Deployment Guide

Complete guide for deploying the Buyer Intent Lead Generation dApp to production.

## Pre-Deployment Checklist

- [ ] All environment variables configured
- [ ] Typesense instance set up and accessible
- [ ] Collections created in Typesense
- [ ] Sample data loaded (optional)
- [ ] Build tested locally: `npm run build`
- [ ] Docker image builds successfully
- [ ] All tests passing (if applicable)

## Deployment Options

### Option 1: Docker to Hostinger Horizons

#### Prerequisites
- Hostinger account with container hosting
- Docker image built and pushed to registry

#### Steps

1. **Build Docker image**
   ```bash
   docker build -t buyer-intent-app:latest .
   ```

2. **Tag for registry**
   ```bash
   docker tag buyer-intent-app:latest your-registry/buyer-intent-app:latest
   ```

3. **Push to registry**
   ```bash
   docker push your-registry/buyer-intent-app:latest
   ```

4. **Deploy via Hostinger**
   - Log in to Hostinger dashboard
   - Navigate to Container Hosting
   - Create new container
   - Select image: `your-registry/buyer-intent-app:latest`
   - Configure port: 5173
   - Set environment variables (see below)
   - Deploy

5. **Configure Environment Variables in Hostinger**
   ```
   REACT_APP_TYPESENSE_HOST=your-typesense-host.com
   REACT_APP_TYPESENSE_PORT=443
   REACT_APP_TYPESENSE_PROTOCOL=https
   REACT_APP_TYPESENSE_API_KEY=your_production_key
   NODE_ENV=production
   ```

### Option 2: Traditional Server Deployment

#### Prerequisites
- Node.js 18+ installed on server
- Nginx or Apache for reverse proxy
- SSL certificate (Let's Encrypt)

#### Steps

1. **Build application**
   ```bash
   npm run build
   ```

2. **Copy dist folder to server**
   ```bash
   scp -r dist/ user@server:/var/www/buyer-intent-app/
   ```

3. **Install serve package**
   ```bash
   npm install -g serve
   ```

4. **Configure Nginx**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:5173;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

5. **Start application**
   ```bash
   serve -s dist -l 5173
   ```

6. **Use PM2 for process management**
   ```bash
   npm install -g pm2
   pm2 start "serve -s dist -l 5173" --name buyer-intent-app
   pm2 startup
   pm2 save
   ```

### Option 3: Vercel Deployment

#### Prerequisites
- Vercel account
- GitHub repository

#### Steps

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to vercel.com
   - Click "New Project"
   - Select GitHub repository
   - Configure build settings:
     - Framework: Vite
     - Build Command: `npm run build`
     - Output Directory: `dist`

3. **Set environment variables**
   - In Vercel dashboard, go to Settings > Environment Variables
   - Add all REACT_APP_* variables

4. **Deploy**
   - Click "Deploy"
   - Vercel automatically builds and deploys

### Option 4: Netlify Deployment

#### Prerequisites
- Netlify account
- GitHub repository

#### Steps

1. **Create netlify.toml**
   ```toml
   [build]
   command = "npm run build"
   publish = "dist"

   [[redirects]]
   from = "/*"
   to = "/index.html"
   status = 200
   ```

2. **Connect to Netlify**
   - Go to netlify.com
   - Click "New site from Git"
   - Select GitHub repository
   - Configure build:
     - Build command: `npm run build`
     - Publish directory: `dist`

3. **Set environment variables**
   - In Netlify dashboard, go to Site settings > Build & deploy > Environment
   - Add all REACT_APP_* variables

4. **Deploy**
   - Netlify automatically builds and deploys on push

## Production Environment Variables

```bash
# Typesense (Production)
REACT_APP_TYPESENSE_HOST=your-typesense-prod.com
REACT_APP_TYPESENSE_PORT=443
REACT_APP_TYPESENSE_PROTOCOL=https
REACT_APP_TYPESENSE_API_KEY=your_secure_production_key

# Application
REACT_APP_ENV=production
NODE_ENV=production
```

## Security Considerations

### API Key Management
- Never commit API keys to version control
- Use environment variables for all secrets
- Rotate API keys regularly
- Use read-only API keys when possible

### HTTPS/SSL
- Always use HTTPS in production
- Obtain SSL certificate (Let's Encrypt is free)
- Configure HSTS headers
- Redirect HTTP to HTTPS

### CORS Configuration
- Configure Typesense CORS for your domain
- Restrict API access to your domain
- Use API key restrictions

### Database Security
- Enable authentication on Typesense
- Use strong API keys
- Backup data regularly
- Monitor access logs

## Performance Optimization

### CDN Configuration
- Serve static assets from CDN
- Enable gzip compression
- Cache static files (CSS, JS, images)
- Use CloudFlare or similar CDN

### Caching Strategy
```nginx
# Cache static assets for 1 year
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}

# Don't cache HTML
location ~* \.html$ {
    expires -1;
    add_header Cache-Control "public, must-revalidate, proxy-revalidate";
}
```

### Monitoring & Logging
- Set up error tracking (Sentry, LogRocket)
- Monitor application performance (New Relic, DataDog)
- Set up uptime monitoring
- Configure log aggregation

## Backup & Disaster Recovery

### Database Backups
```bash
# Backup Typesense data
docker exec typesense tar czf /tmp/backup.tar.gz /data

# Restore from backup
docker exec typesense tar xzf /tmp/backup.tar.gz -C /
```

### Application Backups
- Use version control (Git)
- Tag releases
- Keep deployment history
- Document rollback procedures

## Rollback Procedure

### Docker Rollback
```bash
# Revert to previous image
docker pull your-registry/buyer-intent-app:previous-version
docker stop buyer-intent-app
docker rm buyer-intent-app
docker run -d --name buyer-intent-app your-registry/buyer-intent-app:previous-version
```

### Traditional Server Rollback
```bash
# Keep previous dist folder
cp -r dist dist.backup
# Restore previous version
cp -r dist.previous dist
# Restart application
pm2 restart buyer-intent-app
```

## Monitoring Checklist

- [ ] Application uptime monitoring
- [ ] Error rate tracking
- [ ] Performance metrics (response time, load time)
- [ ] API rate limiting
- [ ] Database connection monitoring
- [ ] Disk space monitoring
- [ ] Memory usage monitoring
- [ ] CPU usage monitoring

## Troubleshooting Production Issues

### Application Not Starting
```bash
# Check logs
docker logs buyer-intent-app

# Verify environment variables
docker inspect buyer-intent-app

# Check port availability
lsof -i :5173
```

### Typesense Connection Issues
```bash
# Test connection
curl https://your-typesense-host:443/health

# Check API key
curl -H "X-TYPESENSE-API-KEY: your_key" https://your-typesense-host:443/health
```

### Performance Issues
- Check browser DevTools Network tab
- Monitor server CPU/memory
- Check Typesense query performance
- Review application logs
- Check CDN cache hit rate

## Maintenance Schedule

- **Daily**: Monitor error logs and uptime
- **Weekly**: Review performance metrics
- **Monthly**: Update dependencies, security patches
- **Quarterly**: Full backup and disaster recovery test
- **Annually**: Security audit, capacity planning

## Support & Documentation

- Typesense Docs: https://typesense.org/docs/
- React Router: https://reactrouter.com/
- Vite: https://vitejs.dev/
- Docker: https://docs.docker.com/

---

**Deployment successful! Monitor your application closely in the first 24 hours.**
