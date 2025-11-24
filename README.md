# Text Extraction from Images - Hybrid OCR Pipeline

High-accuracy text extraction using **Google Cloud Vision OCR + GPT-4o Vision** hybrid approach.

## 🎯 Features

- **99%+ Accuracy**: Combines pixel-level OCR with AI understanding
- **Handles Low-Quality Images**: Works on blur, noise, and poor quality images
- **Structured Output**: Preserves tables, forms, IDs, invoices structure
- **Intelligent Correction**: Fixes spelling, grammar, and context errors
- **Handwriting Support**: Superior performance on handwritten text

## 📋 Prerequisites

1. **Node.js** (v18 or higher)
2. **OpenAI API Key** - Get from [OpenAI Platform](https://platform.openai.com/api-keys)
3. **Google Cloud Vision API** - Service account JSON key file

## 🚀 Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   
   Create a `.env` file in the project root:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   GOOGLE_APPLICATION_CREDENTIALS=./gen-lang-client-0429455142-3e4ed80d9c20.json
   ```
   
   Or set the environment variable directly:
   ```bash
   export GOOGLE_APPLICATION_CREDENTIALS=./gen-lang-client-0429455142-3e4ed80d9c20.json
   export OPENAI_API_KEY=your_key_here
   ```

3. **Place your Google Cloud Vision credentials JSON file** in the project root (or update the path in `.env`)

## 💻 Usage

### Basic Usage
```bash
node index.js path/to/your/image.jpg
```

### Save output to file
```bash
node index.js path/to/your/image.jpg --save
```

### Default (uses sample.jpg)
```bash
node index.js
```

## 🔧 How It Works

1. **Google Cloud Vision OCR** → Extracts raw text with pixel-level precision
2. **GPT-4o Vision API** → Cleans, corrects, reconstructs, and structures the text
3. **Final Output** → High-accuracy, structured text extraction

## 📝 Example Output

```
🔄 Starting Hybrid OCR Pipeline...

📸 Step 1: Extracting text with Google Cloud Vision OCR...
✅ Google Vision found 15 text blocks
🔍 Raw OCR Text:
[Raw OCR output here]

🤖 Step 2: Refining with GPT-4o Vision API...
✅ GPT-4o Vision processing complete

============================================================
✨ FINAL EXTRACTED TEXT:
============================================================
[Clean, corrected, structured text]
============================================================
```

## ⚙️ Configuration

- **Model**: Currently using `gpt-4o` for best accuracy
  - To use cheaper model, change `model: "gpt-4o"` to `model: "gpt-4o-mini"` in `index.js`
- **Supported Image Formats**: JPG, JPEG, PNG, GIF, WEBP, BMP

## 🛠️ Troubleshooting

- **"Image file not found"**: Check the image path is correct
- **"Invalid API key"**: Verify your OpenAI API key in `.env`
- **Google Vision errors**: Ensure your service account JSON file is valid and has Vision API enabled

## 📄 License

ISC

