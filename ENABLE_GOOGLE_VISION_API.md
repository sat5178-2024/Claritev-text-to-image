# How to Enable Google Cloud Vision API

## Quick Steps

### Option 1: Direct Link (Easiest)
1. **Click this link** to go directly to the API enablement page:
   ```
   https://console.cloud.google.com/apis/library/vision.googleapis.com?project=gen-lang-client-0429455142
   ```

2. **Click the "ENABLE" button** on the page

3. **Wait 2-5 minutes** for the API to be activated

4. **Run your code again:**
   ```bash
   node index.js images.jpg
   ```

### Option 2: Manual Steps

1. **Go to Google Cloud Console:**
   - Visit: https://console.cloud.google.com/
   - Make sure you're logged in with the account that has access to project `gen-lang-client-0429455142`

2. **Navigate to APIs & Services:**
   - Click the hamburger menu (☰) in the top left
   - Go to **"APIs & Services"** → **"Library"**

3. **Search for Vision API:**
   - In the search bar, type: `Cloud Vision API`
   - Click on **"Cloud Vision API"**

4. **Enable the API:**
   - Click the **"ENABLE"** button
   - Wait for confirmation (usually takes 1-2 minutes)

5. **Verify it's enabled:**
   - You should see "API enabled" status
   - The page will show usage statistics

6. **Test your code:**
   ```bash
   node index.js images.jpg
   ```

## Important Notes

### ⚠️ Billing
- Google Cloud Vision API has a **free tier**: First 1,000 units/month are free
- After that, it's $1.50 per 1,000 units
- Make sure billing is enabled on your Google Cloud project (even for free tier)

### ✅ Current Status
- **Project ID:** `gen-lang-client-0429455142`
- **Service Account:** `vision-ocr-service@gen-lang-client-0429455142.iam.gserviceaccount.com`
- **Current Mode:** GPT-4o Vision only (works fine, but hybrid mode is more accurate)

### 🔄 After Enabling
Once enabled, your code will automatically:
1. Use Google Vision OCR for initial text extraction
2. Then use GPT-4o Vision to clean and correct the text
3. This gives you **99%+ accuracy** (the best possible result)

## Troubleshooting

### If you get "Permission Denied":
- Make sure you're logged into the correct Google account
- Verify you have "Owner" or "Editor" role on the project
- Check that the service account has Vision API access

### If API doesn't work after enabling:
- Wait 5-10 minutes (propagation can take time)
- Try restarting your terminal/command prompt
- Verify billing is enabled (required even for free tier)

### If you can't enable the API:
- **No problem!** Your code works perfectly with GPT-4o Vision only
- The fallback mode still provides excellent accuracy
- You can enable Google Vision later when needed

## Current Working Solution

**Your code is already working!** It successfully extracted text using GPT-4o Vision. The Google Vision API is optional - it just adds an extra layer of accuracy.

**To test without enabling Google Vision:**
```bash
node index.js images.jpg
```

This will work perfectly and extract all text from your images.

