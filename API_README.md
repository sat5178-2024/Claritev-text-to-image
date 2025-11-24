# 🚀 Medical Report Extraction API

Express.js API server for medical report image extraction with structured JSON output.

## 📋 Features

- ✅ RESTful API with Express.js
- ✅ Image upload with drag & drop support
- ✅ Real-time processing status
- ✅ Beautiful HTML interface
- ✅ Interactive data visualization with Chart.js
- ✅ Structured JSON output
- ✅ Automatic file management

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file:
```env
OPENAI_API_KEY=your_openai_api_key_here
GOOGLE_APPLICATION_CREDENTIALS=./gen-lang-client-0429455142-3e4ed80d9c20.json
PORT=3000
```

### 3. Start the Server
```bash
npm run server
```

The server will start on `http://localhost:3000`

## 📡 API Endpoints

### POST `/api/extract`
Extract medical report data from uploaded image.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: `image` (file)

**Response:**
```json
{
  "success": true,
  "data": {
    "metadata": { ... },
    "patientInformation": { ... },
    "reportHeader": { ... },
    "panels": [ ... ],
    "impressions": { ... },
    "recommendations": { ... },
    "qualityMetrics": { ... }
  },
  "jsonPath": "path/to/output/file.json",
  "imageUrl": "/uploads/filename.jpg"
}
```

### GET `/`
Upload page (HTML)

### GET `/report`
Report display page (HTML)

## 🎨 Web Interface

### Upload Page (`/`)
- Drag & drop image upload
- File validation (type, size)
- Real-time processing status
- Error handling

### Report Page (`/report`)
- Patient information display
- Quality metrics visualization
- Interactive charts (Chart.js)
- Test results table
- Impressions and recommendations
- Modern, responsive design

## 📁 Project Structure

```
├── server.js              # Express API server
├── api-extract.js         # Extraction logic (exported)
├── index.js               # CLI version
├── public/
│   ├── index.html         # Upload page
│   └── report.html        # Report display page
├── uploads/               # Uploaded images (auto-created)
└── output/                # JSON outputs (auto-created)
```

## 🔧 Configuration

### File Upload Limits
- Max file size: 10MB
- Allowed types: JPG, PNG, GIF, BMP, WEBP

### Port Configuration
Default: `3000`
Override with `PORT` environment variable

## 📊 Data Visualization

The report page includes:
- **Bar Charts**: Test results with color-coded status
- **Metrics Cards**: Confidence, completeness, accuracy
- **Data Tables**: Detailed test results
- **Responsive Design**: Works on all devices

## 🛠️ Development

### Run in Development Mode
```bash
NODE_ENV=development npm run server
```

### Run CLI Version
```bash
npm start images/1.jpg
```

## 📝 Notes

- Uploaded files are stored in `uploads/` directory
- JSON outputs are saved in `output/` directory
- Files are automatically cleaned up (you may want to add cleanup logic)
- Session storage is used to pass data between pages

## 🔒 Security Considerations

- Add authentication for production use
- Implement file cleanup/rotation
- Add rate limiting
- Validate and sanitize all inputs
- Use HTTPS in production

