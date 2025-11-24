# 🌐 Expose Your App to Public URL with ngrok
npm install -g ngrok

ngrok config add-authtoken 2LOghjaNakOgtu32eYpiHEzwgIc_2Zkwyfzfve8zexYunzmDA

https://63a89442ce5e.ngrok-free.app


Step 1: Install ngrok
Download from: https://ngrok.com/download
Extract ngrok.exe to a folder (e.g., C:\ngrok\)
Sign up at: https://dashboard.ngrok.com/signup (free account)
Get your authtoken from: https://dashboard.ngrok.com/get-started/your-authtoken


Step 2: Configure ngrok
    ngrok config add-authtoken YOUR_AUTH_TOKEN_HERE
Step 3: Start your server
    npm run server
    Keep this terminal open. Server runs on http://localhost:3000
Step 4: Start ngrok (new terminal)
Open a new PowerShell/Command Prompt and run:
    ngrok http 3000
You'll see output like:
Step 5: Share the URL
https://63a89442ce5e.ngrok-free.app

track
http://127.0.0.1:4040/inspect/http

## Step-by-Step Guide

### Step 1: Install ngrok

#### Option A: Download from Website (Recommended)
1. Go to: https://ngrok.com/download
2. Download ngrok for Windows
3. Extract the `ngrok.exe` file to a folder (e.g., `C:\ngrok\`)
4. Add ngrok to your PATH (optional but recommended)

#### Option B: Using Package Manager
```bash
# Using Chocolatey (if installed)
choco install ngrok

# Using Scoop (if installed)
scoop install ngrok
```

### Step 2: Sign Up for ngrok Account (Free)

1. Go to: https://dashboard.ngrok.com/signup
2. Sign up for a free account
3. Get your authtoken from: https://dashboard.ngrok.com/get-started/your-authtoken

### Step 3: Configure ngrok

Open PowerShell or Command Prompt and run:

```bash
ngrok config add-authtoken YOUR_AUTH_TOKEN_HERE
```

Replace `YOUR_AUTH_TOKEN_HERE` with the token from step 2.

### Step 4: Start Your Express Server

In your project directory, run:

```bash
npm run server
```

Your server should start on `http://localhost:3000`

**Keep this terminal window open!**

### Step 5: Start ngrok (In a NEW Terminal)

Open a **new** PowerShell/Command Prompt window and run:

```bash
ngrok http 3000
```

You'll see output like:
```
Session Status                online
Account                       Your Name (Plan: Free)
Version                       3.x.x
Region                        United States (us)
Latency                       -
Web Interface                 http://127.0.0.1:4040
Forwarding                    https://abc123.ngrok-free.app -> http://localhost:3000

Connections                   ttl     opn     rt1     rt5     p50     p90
                              0       0       0.00    0.00    0.00    0.00
```

### Step 6: Copy Your Public URL

Copy the **Forwarding URL** (e.g., `https://abc123.ngrok-free.app`)

This is your public URL that you can share with friends!

### Step 7: Share with Friends

Send them the ngrok URL:
```
https://abc123.ngrok-free.app
```

They can now:
- Access the upload page
- Upload medical report images
- View the extracted results

---

## 🔧 Quick Commands Reference

### Start Server
```bash
npm run server
```

### Start ngrok (in separate terminal)
```bash
ngrok http 3000
```

### Stop ngrok
Press `Ctrl+C` in the ngrok terminal

### Stop Server
Press `Ctrl+C` in the server terminal

---

## ⚠️ Important Notes

### 1. **Keep Both Terminals Open**
- Terminal 1: Express server (must stay running)
- Terminal 2: ngrok (must stay running)

### 2. **Free Plan Limitations**
- URL changes every time you restart ngrok
- Session timeout after 2 hours (free plan)
- Limited requests per minute

### 3. **Static URL (Paid Plan)**
If you want a permanent URL, upgrade to ngrok paid plan.

### 4. **Security**
- Your app is publicly accessible
- Anyone with the URL can use it
- Consider adding authentication for production

### 5. **ngrok Web Interface**
Visit `http://127.0.0.1:4040` to see:
- Request logs
- Request/response details
- Replay requests

---

## 🚀 Alternative: Using ngrok with Custom Domain (Free)

You can also use a custom subdomain (requires account setup):

```bash
ngrok http 3000 --domain=your-custom-name.ngrok-free.app
```

---

## 📝 Troubleshooting

### "ngrok: command not found"
- Make sure ngrok is in your PATH
- Or use full path: `C:\ngrok\ngrok.exe http 3000`

### "Port 3000 already in use"
- Change port in `.env`: `PORT=3001`
- Then use: `ngrok http 3001`

### "Connection refused"
- Make sure your Express server is running first
- Check the port matches (default: 3000)

### "ngrok session expired"
- Free plan sessions expire after 2 hours
- Just restart ngrok: `ngrok http 3000`

---

## 🎯 Quick Start (All Steps)

```bash
# Terminal 1: Start server
cd D:\GenAI-POC\qualitest\text-extraction-from-image\node-text-extraction
npm run server

# Terminal 2: Start ngrok
ngrok http 3000

# Copy the Forwarding URL and share with friends!
```

---

## 💡 Pro Tips

1. **Use ngrok web interface** (`http://127.0.0.1:4040`) to monitor requests
2. **Keep server logs open** to see processing status
3. **Test the URL yourself** before sharing
4. **Share both URLs**: ngrok URL for friends, localhost for you
5. **Use ngrok inspector** to debug API calls

---

## 🔗 Useful Links

- ngrok Dashboard: https://dashboard.ngrok.com
- ngrok Documentation: https://ngrok.com/docs
- Get Authtoken: https://dashboard.ngrok.com/get-started/your-authtoken

