// Export the extraction function for use in API
import vision from '@google-cloud/vision';
import OpenAI from "openai";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Google Cloud Vision with credentials
const client = new vision.ImageAnnotatorClient({
  keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS || path.join(__dirname, 'gen-lang-client-0429455142-3e4ed80d9c20.json')
});

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Convert image to base64 for GPT-4o Vision API
 */
function imageToBase64(imagePath) {
  const imageBuffer = fs.readFileSync(imagePath);
  return imageBuffer.toString('base64');
}

/**
 * Get image MIME type from file extension
 */
function getImageMimeType(imagePath) {
  const ext = path.extname(imagePath).toLowerCase();
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.bmp': 'image/bmp'
  };
  return mimeTypes[ext] || 'image/jpeg';
}

/**
 * Create human-readable text summary from structured medical report data
 */
function createReadableTextFromStructuredData(data) {
  const lines = [];
  
  // Header
  lines.push(`MEDICAL REPORT - ${data.metadata?.reportType?.toUpperCase() || 'UNKNOWN TYPE'}`);
  lines.push(`Report Date: ${data.reportHeader?.reportDate?.value || 'N/A'}`);
  lines.push(`Facility: ${data.reportHeader?.facilityName?.value || 'N/A'}`);
  lines.push('');
  
  // Patient Information
  lines.push('PATIENT INFORMATION:');
  lines.push(`Name: ${data.patientInformation?.patientName?.value || 'N/A'}`);
  lines.push(`ID: ${data.patientInformation?.patientId?.value || 'N/A'}`);
  lines.push(`DOB: ${data.patientInformation?.dateOfBirth?.value || 'N/A'}`);
  lines.push(`Gender: ${data.patientInformation?.gender?.value || 'N/A'}`);
  if (data.patientInformation?.age?.value) {
    lines.push(`Age: ${data.patientInformation.age.value} years`);
  }
  lines.push('');
  
  // Test Results
  if (data.panels && data.panels.length > 0) {
    lines.push('TEST RESULTS:');
    data.panels.forEach((panel, idx) => {
      if (panel.content?.tests && panel.content.tests.length > 0) {
        panel.content.tests.forEach(test => {
          lines.push(`\nTest: ${test.testName?.value || 'N/A'}`);
          if (test.testCode?.value) {
            lines.push(`Code: ${test.testCode.value}`);
          }
          if (test.results && test.results.length > 0) {
            test.results.forEach(result => {
              const param = result.parameter?.value || result.parameter?.abbreviation || 'N/A';
              const value = result.result?.numeric !== undefined 
                ? result.result.numeric 
                : result.result?.text || 'N/A';
              const unit = result.result?.unit || '';
              const range = result.referenceRange?.text || 
                (result.referenceRange?.low && result.referenceRange?.high
                  ? `${result.referenceRange.low}-${result.referenceRange.high}`
                  : 'N/A');
              const status = result.status?.flag || 'N/A';
              
              lines.push(`  ${param}: ${value} ${unit} (Range: ${range}, Status: ${status})`);
            });
          }
        });
      }
    });
    lines.push('');
  }
  
  // Impressions
  if (data.impressions?.primaryDiagnosis?.value && data.impressions.primaryDiagnosis.value !== 'Unknown') {
    lines.push('IMPRESSIONS:');
    lines.push(`Primary Diagnosis: ${data.impressions.primaryDiagnosis.value}`);
    if (data.impressions.primaryDiagnosis.icd10Code) {
      lines.push(`ICD-10 Code: ${data.impressions.primaryDiagnosis.icd10Code}`);
    }
    lines.push('');
  }
  
  // Recommendations
  if (data.recommendations?.treatmentPlan?.value && data.recommendations.treatmentPlan.value !== 'Unknown') {
    lines.push('RECOMMENDATIONS:');
    lines.push(data.recommendations.treatmentPlan.value);
    if (data.recommendations.followUp?.date && data.recommendations.followUp.date !== 'Unknown') {
      lines.push(`Follow-up: ${data.recommendations.followUp.date}`);
    }
    lines.push('');
  }
  
  return lines.join('\n');
}

/**
 * Hybrid OCR Pipeline with Structured JSON Output
 */
export async function extractMedicalReportStructured(imagePath) {
  try {
    // Validate image file exists
    if (!fs.existsSync(imagePath)) {
      throw new Error(`Image file not found: ${imagePath}`);
    }

    let googleText = "";
    let useGoogleVision = true;

    // Step 1: Google Cloud Vision OCR
    try {
      const imageBuffer = fs.readFileSync(imagePath);
      const [result] = await client.textDetection({
        image: { content: imageBuffer }
      });
      googleText = result.fullTextAnnotation?.text || "";
    } catch (googleError) {
      if (googleError.message.includes('PERMISSION_DENIED') || googleError.message.includes('API has not been used')) {
        useGoogleVision = false;
      } else {
        useGoogleVision = false;
      }
    }

    // Step 2: Structured Output with GPT-4o Vision
    const imageBase64 = imageToBase64(imagePath);
    const mimeType = getImageMimeType(imagePath);

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are an expert medical document analyst. Extract all information from medical report images and structure it as a JSON object.

REQUIRED JSON STRUCTURE:
{
  "metadata": {
    "documentType": "medical_report",
    "reportType": "lab_report | radiology_report | pathology_report | etc.",
    "imageSource": "file path",
    "processingDate": "ISO date string",
    "ocrConfidence": 0.0-1.0,
    "layoutType": "split_screen | single_panel | multi_panel",
    "panels": { "count": number, "orientation": "vertical|horizontal", "layout": "left_right|top_bottom" }
  },
  "patientInformation": {
    "patientName": { "value": "string", "confidence": 0.0-1.0 },
    "patientId": { "value": "string", "label": "string", "confidence": 0.0-1.0 },
    "dateOfBirth": { "value": "YYYY-MM-DD", "confidence": 0.0-1.0 },
    "gender": { "value": "string", "confidence": 0.0-1.0 },
    "age": { "value": number, "unit": "years", "calculated": boolean }
  },
  "reportHeader": {
    "facilityName": { "value": "string", "confidence": 0.0-1.0 },
    "reportDate": { "value": "YYYY-MM-DD", "time": "HH:MM:SS", "confidence": 0.0-1.0 },
    "reportType": { "value": "string", "confidence": 0.0-1.0 },
    "reportStatus": { "value": "Final|Preliminary", "confidence": 0.0-1.0 },
    "accessionNumber": { "value": "string", "confidence": 0.0-1.0 },
    "collectionDate": { "value": "YYYY-MM-DD", "confidence": 0.0-1.0 }
  },
  "orderingPhysician": {
    "name": { "value": "string", "confidence": 0.0-1.0 },
    "specialty": { "value": "string", "confidence": 0.0-1.0 }
  },
  "panels": [
    {
      "panelId": "left|right|main",
      "panelType": "primary|secondary|current_results|reference_data",
      "position": "left|right|top|bottom",
      "content": {
        "section": "string",
        "tests": [
          {
            "testName": { "value": "string", "abbreviation": "string", "confidence": 0.0-1.0 },
            "testCode": { "value": "string", "confidence": 0.0-1.0 },
            "results": [
              {
                "parameter": { "value": "string", "abbreviation": "string", "confidence": 0.0-1.0 },
                "result": { "numeric": number, "text": "string", "unit": "string", "confidence": 0.0-1.0 },
                "referenceRange": { "low": number, "high": number, "text": "string", "unit": "string" },
                "status": { "flag": "Normal|High|Low|Critical", "abnormal": boolean, "confidence": 0.0-1.0 }
              }
            ],
            "orderedDate": { "value": "YYYY-MM-DD", "confidence": 0.0-1.0 }
          }
        ],
        "referenceRanges": [
          { "parameter": "string", "normalRange": "string", "confidence": 0.0-1.0 }
        ],
        "previousResults": [
          { "date": "YYYY-MM-DD", "values": {}, "confidence": 0.0-1.0 }
        ],
        "notes": { "value": "string", "confidence": 0.0-1.0 }
      }
    }
  ],
  "impressions": {
    "primaryDiagnosis": { "value": "string", "icd10Code": "string", "confidence": 0.0-1.0 },
    "secondaryDiagnoses": [{ "value": "string", "icd10Code": "string", "confidence": 0.0-1.0 }]
  },
  "recommendations": {
    "treatmentPlan": { "value": "string", "confidence": 0.0-1.0 },
    "followUp": { "date": "YYYY-MM-DD", "type": "string", "confidence": 0.0-1.0 },
    "medications": [{ "name": "string", "dosage": "string", "frequency": "string", "confidence": 0.0-1.0 }]
  },
  "footer": {
    "physicianSignature": { "name": "string", "credentials": "string", "confidence": 0.0-1.0 },
    "signatureDate": { "value": "YYYY-MM-DD", "confidence": 0.0-1.0 },
    "reportStatus": { "value": "string", "confidence": 0.0-1.0 }
  },
  "extractedText": {
    "rawOcrText": "string",
    "refinedText": "string",
    "fullText": "string"
  },
  "imagingParameters": {
    "exposureSettings": [
      {
        "row": "top|bottom|1|2",
        "kv": { "value": number, "unit": "KV", "confidence": 0.0-1.0 },
        "ma": { "value": number, "unit": "mA", "confidence": 0.0-1.0 },
        "exposureTime": { "value": number, "unit": "ms", "confidence": 0.0-1.0 },
        "angle": { "value": number, "unit": "degrees", "label": "string", "confidence": 0.0-1.0 },
        "sid": { "value": number, "unit": "in|cm", "confidence": 0.0-1.0 },
        "fd": { "value": number, "unit": "in|cm", "confidence": 0.0-1.0 },
        "collimation": { "values": [number], "units": ["in|cm"], "confidence": 0.0-1.0 },
        "dose": { "value": number, "unit": "mGy", "label": "string", "confidence": 0.0-1.0 },
        "remainingTime": { "value": number, "unit": "min", "confidence": 0.0-1.0 },
        "vesselInfo": { "value": "string", "confidence": 0.0-1.0 },
        "imageQuality": { "value": "string", "confidence": 0.0-1.0 }
      }
    ],
    "seriesInfo": {
      "seriesNumber": { "value": "string", "confidence": 0.0-1.0 },
      "imageNumber": { "value": "string", "format": "X/Y", "confidence": 0.0-1.0 },
      "date": { "value": "YYYY-MM-DD", "confidence": 0.0-1.0 },
      "time": { "value": "HH:MM:SS", "confidence": 0.0-1.0 },
      "duration": { "value": "string", "format": "HH:MM:SS", "confidence": 0.0-1.0 }
    },
    "allVisibleData": {
      "topSection": { "text": "string", "data": {} },
      "bottomSection": { "text": "string", "data": {} },
      "whiteTopSection": { "text": "string", "data": {} },
      "whiteBottomSection": { "text": "string", "data": {} },
      "allLabelsAndValues": [{ "label": "string", "value": "string|number", "unit": "string", "location": "top|bottom|white_top|white_bottom" }]
    }
  },
  "translations": {
    "detectedLanguages": ["string"],
    "primaryLanguage": "string",
    "translatedTexts": [
      {
        "originalText": "string",
        "originalLanguage": "string",
        "translatedText": "string",
        "translatedLanguage": "english",
        "location": "top|bottom|white_top|white_bottom|main",
        "confidence": 0.0-1.0
      }
    ]
  },
  "qualityMetrics": {
    "overallConfidence": 0.0-1.0,
    "completeness": 0.0-1.0,
    "accuracy": 0.0-1.0,
    "missingFields": ["string"],
    "extractionIssues": ["string"]
  }
}

Your tasks:
1. Identify the report type (lab_report, radiology_report, pathology_report, imaging_equipment_display, etc.)
2. **LANGUAGE DETECTION**: Detect ALL languages present in the image (Chinese, English, Spanish, French, etc.)
3. Extract ALL data from ALL areas of the image:
   - TOP section: Extract all text, labels, and values from the top area
   - BOTTOM section: Extract all text, labels, and values from the bottom area
   - WHITE sections: Extract all data from any white/light colored areas (top and bottom of white areas)
   - ALL visible text: Extract every single piece of text, number, label, and value visible in the image
   - **MULTILINGUAL TEXT**: Extract text in its original language (Chinese, etc.) AND provide English translation
4. Extract all patient information (name, ID, DOB, gender)
5. Extract report header information (facility, dates, accession numbers)
6. Extract imaging/equipment parameters (KV, mA, ms, angles, SID, FD, collimation, dose, etc.)
7. Extract test results with values, units, and reference ranges
8. Extract series information, image numbers, dates, times
9. Identify if the report has split-screen layout (left/right panels or top/bottom rows)
10. Extract all labels and their corresponding values from EVERY section
11. Determine abnormal flags and status for test results
12. Extract impressions, recommendations, and medications if present
13. **TRANSLATION**: For any non-English text (especially Chinese), provide both original and English translation

CRITICAL INSTRUCTIONS:
- Extract EVERY piece of data visible in the image - do not miss anything
- **LANGUAGE HANDLING**: 
  * If you see Chinese, Japanese, Korean, Arabic, or any non-English text, extract it in its ORIGINAL language
  * Also provide accurate English translation for all non-English text
  * Preserve the original text exactly as it appears
- Pay special attention to:
  * Top row/bottom row data (if present)
  * White sections at top and bottom
  * All numerical values (KV, mA, ms, angles, distances, doses, times)
  * All labels and their corresponding values
  * Series numbers, image numbers, dates, times
  * Equipment parameters and settings
  * Error messages, warnings, or status messages in any language
- Preserve numeric values accurately with their units
- Include ALL parameters even if they seem technical or equipment-related
- If you see multiple rows or sections, extract data from each one separately
- For imaging equipment displays, extract all exposure parameters, angles, distances, doses
- Set confidence scores based on clarity of extraction (0.0 to 1.0)
- If a field is not found, use appropriate default values or mark as optional
- For qualityMetrics, calculate overallConfidence and completeness based on extracted fields
- DO NOT SKIP any visible text or data - extract everything!
- **For Chinese/other languages**: Extract original text AND translate to English`
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: useGoogleVision && googleText
                ? `Google OCR extracted this text from the medical report:\n\n${googleText}\n\nIMPORTANT: This OCR text may not capture everything. You MUST analyze the ACTUAL IMAGE carefully to extract ALL data from:
- Top section of the image (all text, numbers, labels)
- Bottom section of the image (all text, numbers, labels)  
- White/light colored areas at top and bottom (all visible data)
- Every single label and its corresponding value
- All imaging parameters (KV, mA, ms, angles, SID, FD, doses, times)
- Series information, image numbers, dates
- Any other visible text or data

LANGUAGE HANDLING:
- If you see Chinese, Japanese, Korean, Arabic, or any non-English text, extract it in ORIGINAL language
- Also provide accurate English translation for ALL non-English text
- Preserve original text exactly as it appears
- Include both original and translated text in the translations section

Extract EVERYTHING you see in the image, not just what's in the OCR text. Return the data in the exact JSON schema format required.`
                : `Extract structured medical report data from this image. 

CRITICAL: Extract ALL data from ALL areas:
- Top section: Extract all text, labels, values
- Bottom section: Extract all text, labels, values
- White sections (top and bottom): Extract all visible data
- Every label-value pair you can see
- All imaging/equipment parameters
- Series numbers, image numbers, dates, times
- Everything visible in the image

LANGUAGE HANDLING:
- Detect all languages present (Chinese, English, etc.)
- Extract text in its ORIGINAL language (preserve Chinese characters, etc.)
- Translate ALL non-English text to English
- Include both original and translated versions in translations section

Be extremely thorough - do not miss any data. Return the data in the exact JSON schema format required.`
            },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${imageBase64}`
              }
            }
          ]
        }
      ],
      max_tokens: 4096
    });

    // Parse the structured JSON response
    const structuredData = JSON.parse(response.choices[0].message.content);

    // Add metadata
    structuredData.metadata.imageSource = imagePath;
    structuredData.metadata.processingDate = new Date().toISOString();
    
    // Preserve raw OCR text
    structuredData.extractedText.rawOcrText = googleText;
    
    // Create human-readable refined text from structured data
    if (!structuredData.extractedText.refinedText || structuredData.extractedText.refinedText.trim() === '') {
      structuredData.extractedText.refinedText = createReadableTextFromStructuredData(structuredData);
    }
    
    // Set fullText to refined text (cleaned version)
    structuredData.extractedText.fullText = structuredData.extractedText.refinedText;
    
    return structuredData;

  } catch (error) {
    console.error("❌ Error in structured extraction:", error.message);
    throw error;
  }
}

