# 🚀 Quick Start Guide - Expose App with ngrok

## Prerequisites
- Node.js installed
- ngrok installed (see NGROK_SETUP.md)
- ngrok account and authtoken configured

## 🎯 3 Simple Steps

### Step 1: Start Your Server
```bash
npm run server
```
✅ Server running on `http://localhost:3000`

### Step 2: Start ngrok (New Terminal)
```bash
ngrok http 3000
```
✅ Copy the `Forwarding` URL (e.g., `https://abc123.ngrok-free.app`)

### Step 3: Share the URL
Send the ngrok URL to your friends!

---

## 📋 Full Command Sequence

```bash
# Terminal 1
npm run server

# Terminal 2 (new window)
ngrok http 3000
```

---

## ⚠️ Remember
- Keep BOTH terminals open
- ngrok URL changes when you restart
- Free plan: 2-hour session limit

