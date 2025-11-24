import vision from '@google-cloud/vision';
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

/**
 * Test Google Cloud Vision API only (no GPT-4o calls)
 */
async function testGoogleVision(imagePath) {
  try {
    // Validate image file exists
    if (!fs.existsSync(imagePath)) {
      throw new Error(`Image file not found: ${imagePath}`);
    }

    console.log("=".repeat(60));
    console.log("🧪 Testing Google Cloud Vision API Only");
    console.log("=".repeat(60));
    console.log(`📁 Image: ${imagePath}\n`);

    // Read image file
    console.log("📸 Reading image file...");
    const imageBuffer = fs.readFileSync(imagePath);
    console.log(`✅ Image loaded (${(imageBuffer.length / 1024).toFixed(2)} KB)\n`);

    // Test 1: Text Detection
    console.log("🔍 Test 1: Text Detection...");
    let fullText = ""; // Declare outside try block for comparison later
    try {
      const [textResult] = await client.textDetection({
        image: { content: imageBuffer }
      });

      const detectedTexts = textResult.textAnnotations || [];
      fullText = textResult.fullTextAnnotation?.text || "";

      console.log(`✅ Text Detection Success!`);
      console.log(`   Found ${detectedTexts.length} text blocks`);
      console.log(`   Full text length: ${fullText.length} characters\n`);

      if (fullText) {
        console.log("📝 Extracted Text:");
        console.log("-".repeat(60));
        console.log(fullText);
        console.log("-".repeat(60));
      } else {
        console.log("⚠️  No text detected in image");
      }
      console.log("");

      // Show first few text blocks with coordinates
      if (detectedTexts.length > 1) {
        console.log("📍 First 5 text blocks with locations:");
        detectedTexts.slice(1, 6).forEach((text, index) => {
          const vertices = text.boundingPoly?.vertices || [];
          console.log(`   ${index + 1}. "${text.description}"`);
          if (vertices.length > 0) {
            console.log(`      Location: (${vertices[0].x}, ${vertices[0].y})`);
          }
        });
        console.log("");
      }

    } catch (textError) {
      console.error("❌ Text Detection Failed!");
      console.error("   Error:", textError.message);
      console.error("   Code:", textError.code);
      throw textError;
    }

    // Test 2: Document Text Detection (better for documents)
    console.log("📄 Test 2: Document Text Detection (for better document handling)...");
    try {
      const [docResult] = await client.documentTextDetection({
        image: { content: imageBuffer }
      });

      const docText = docResult.fullTextAnnotation?.text || "";
      const docBlocks = docResult.textAnnotations || [];

      console.log(`✅ Document Text Detection Success!`);
      console.log(`   Found ${docBlocks.length} text blocks`);
      console.log(`   Full text length: ${docText.length} characters\n`);

      if (docText) {
        if (docText !== fullText) {
          console.log("📝 Document Text (differs from regular text detection):");
        } else {
          console.log("📝 Document Text (same as regular text detection):");
        }
        console.log("-".repeat(60));
        console.log(docText);
        console.log("-".repeat(60));
        console.log("");
      } else {
        console.log("⚠️  No document text detected (this is normal for non-document images)\n");
      }

    } catch (docError) {
      console.log("⚠️  Document Text Detection Failed (this is optional)");
      console.log("   Error:", docError.message);
      console.log("");
    }

    // Summary
    console.log("=".repeat(60));
    console.log("✅ Google Cloud Vision API Test Complete!");
    console.log("=".repeat(60));
    console.log("\n💡 If you see errors above, check:");
    console.log("   1. API is enabled: https://console.cloud.google.com/apis/library/vision.googleapis.com?project=gen-lang-client-0429455142");
    console.log("   2. Service account has proper permissions");
    console.log("   3. Wait 5-10 minutes if you just enabled the API\n");

  } catch (error) {
    console.error("\n" + "=".repeat(60));
    console.error("❌ Test Failed!");
    console.error("=".repeat(60));
    console.error("Error:", error.message);
    console.error("Code:", error.code || "N/A");
    
    if (error.message.includes('PERMISSION_DENIED') || error.message.includes('API has not been used')) {
      console.error("\n💡 Solutions:");
      console.error("   1. Enable Vision API: https://console.cloud.google.com/apis/library/vision.googleapis.com?project=gen-lang-client-0429455142");
      console.error("   2. Enable Billing (REQUIRED even for free tier):");
      if (error.message.includes('billing')) {
        console.error("      ⚠️  BILLING MUST BE ENABLED!");
        console.error("      Visit: https://console.cloud.google.com/billing/enable?project=gen-lang-client-0429455142");
        console.error("      Note: Free tier = First 1,000 units/month free, then $1.50/1,000 units");
      }
      console.error("   3. Check service account permissions:");
      console.error("      https://console.cloud.google.com/iam-admin/iam?project=gen-lang-client-0429455142");
      console.error("   4. Wait 5-10 minutes after enabling (propagation delay)");
    }
    
    process.exit(1);
  }
}

// Main execution
(async () => {
  try {
    // Get image path from command line argument or use default
    const imagePath = process.argv[2] || "./images.jpg";
    
    await testGoogleVision(imagePath);
    
  } catch (error) {
    console.error("\n❌ Fatal error:", error.message);
    process.exit(1);
  }
})();

