# Horizons Deployment Guide

## ✅ Horizons-Compatible Build

This project has been refactored to work perfectly within Horizons' browser-based React builder environment.

### What Changed

**Removed:**
- ❌ Typesense API integration (external service)
- ❌ Docker & docker-compose files
- ❌ External API dependencies
- ❌ Backend server requirements

**Added:**
- ✅ Client-side data management with localStorage
- ✅ In-memory search functionality
- ✅ Mock data for demo/testing
- ✅ Persistent storage across sessions
- ✅ Zero external API calls

## 🚀 Getting Started in Horizons

### 1. Import Project
1. Open Horizons
2. Create new project
3. Upload/import this project folder
4. Horizons will automatically detect React + Vite setup

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```

Horizons will provide a preview URL automatically.

### 4. Build for Production
```bash
npm run build
```

Output will be in the `dist/` folder, ready for deployment.

## 📊 Data Management

### How Data Works

All data is stored in browser's **localStorage**:
- **B2B Leads**: `buyer_intent_b2b_leads`
- **B2C Leads**: `buyer_intent_b2c_leads`
- **Packages**: `buyer_intent_packages`
- **Geo Locations**: `buyer_intent_geo_locations`

### Mock Data

The app comes with sample data:
- 3 B2B leads (Acme Corp, TechStart Inc, Global Solutions)
- 2 B2C leads (John Smith, Sarah Johnson)
- 4 lead packages (HVAC, Plumbing, Electrical, Roofing)

### Adding New Leads

Users can add leads via the **Lead Capture** forms on the Search page. Data persists in localStorage automatically.

### Exporting Data

Dashboard supports CSV and JSON export of all captured leads.

## 🔍 Search Functionality

Search is **client-side only** - no external APIs:
- Searches across all collections simultaneously
- Instant results as you type
- Filters by keywords in any field
- No network latency

## 🗺️ Map Features

Interactive OpenStreetMap with:
- Click to set location
- Radius slider (10-500km)
- Geolocation button
- Real-time marker updates

All powered by Leaflet + React Leaflet (no external APIs).

## 📦 Project Structure

```
src/
├── components/
│   ├── ui/                    # UI components
│   ├── InteractiveMap.tsx     # Map with radius
│   ├── TypesenseSearch.tsx    # Client-side search
│   ├── LeadCaptureForm.tsx    # Lead forms
│   ├── LeadPackagesBrowser.tsx # Package catalog
│   └── LeadsDashboard.tsx     # Analytics
├── pages/
│   ├── Home.tsx
│   ├── Search.tsx
│   ├── Packages.tsx
│   └── Dashboard.tsx
├── lib/
│   ├── typesense.ts           # Data management
│   └── utils.ts               # Utilities
├── App.tsx                    # Main app
├── main.tsx                   # Entry point
└── index.css                  # Styles
```

## 🎨 Customization

### Add More Mock Data

Edit `src/lib/typesense.ts`:

```typescript
const mockB2BLeads: B2BLead[] = [
  // Add your leads here
]
```

### Change Industries/Niches

Edit `src/lib/utils.ts`:

```typescript
export const INDUSTRIES = [
  'HVAC', 'Plumbing', 'Electrical',
  // Add more industries
]
```

### Customize Colors

Edit `src/index.css` CSS variables:

```css
:root {
  --primary: 0 84.2% 60.2%;  /* Red */
  --background: 0 0% 3.6%;   /* Dark */
  /* ... more colors ... */
}
```

## 🔐 Security Notes

- No sensitive data is transmitted
- All data stays in browser localStorage
- No API keys needed
- Safe for demo/prototype use
- Data clears if browser storage is cleared

## 📱 Browser Compatibility

Works on all modern browsers:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers

## 🚀 Deployment from Horizons

### Option 1: Horizons Hosting
1. Build: `npm run build`
2. Use Horizons' built-in hosting
3. Get instant URL

### Option 2: External Hosting
1. Build: `npm run build`
2. Download `dist/` folder
3. Deploy to:
   - Vercel
   - Netlify
   - GitHub Pages
   - Any static host

### Option 3: Docker (Optional)
If you want to add Docker later:
```bash
docker build -t buyer-intent-app .
docker run -p 5173:5173 buyer-intent-app
```

## 🐛 Troubleshooting

### Data Not Persisting
- Check browser localStorage is enabled
- Clear cache and reload
- Check browser console for errors

### Search Not Working
- Verify mock data is loaded
- Check localStorage in DevTools
- Try refreshing page

### Map Not Showing
- Verify Leaflet CSS is loaded
- Check browser console for errors
- Ensure OpenStreetMap tiles are accessible

### Build Errors
- Run `npm install` again
- Clear `node_modules` and reinstall
- Check Node.js version (18+)

## 📚 Resources

- [React Documentation](https://react.dev)
- [React Router](https://reactrouter.com)
- [TailwindCSS](https://tailwindcss.com)
- [Leaflet](https://leafletjs.com)
- [Framer Motion](https://www.framer.com/motion)

## ✨ Features Summary

✅ Client-side search
✅ Geo-targeting with map
✅ Lead capture forms
✅ E-commerce package browsing
✅ Analytics dashboard
✅ CSV/JSON export
✅ Dark theme UI
✅ Responsive design
✅ localStorage persistence
✅ Zero external APIs
✅ Horizons-compatible
✅ Production-ready

## 🎯 Next Steps

1. **Test locally**: `npm run dev`
2. **Customize data**: Add your own leads/packages
3. **Deploy**: Use Horizons hosting or external provider
4. **Iterate**: Add features as needed

---

**Ready to deploy! 🚀**

This is a fully functional lead generation app that works entirely in the browser, perfect for demos, prototypes, and MVPs.
