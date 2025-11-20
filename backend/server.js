const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'PDF Compliance Backend is running' });
});

// PDF check endpoint
app.post('/check-pdf', async (req, res) => {
  try {
    const { file, fileName, rules } = req.body;
    
    console.log(`Processing PDF: ${fileName} with ${rules.length} rules`);

    // Extract text from PDF
    const pdfText = extractTextFromPDF(file);
    console.log(`Extracted ${pdfText.length} characters from PDF`);

    // Check each rule using LLM
    const results = [];
    const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

    // If no API key, return mock results for development
    if (!OPENAI_API_KEY) {
      console.log('No OpenAI API key found, returning mock results');
      for (const rule of rules) {
        results.push({
          rule: rule,
          status: "pass",
          evidence: "This is mock evidence from the PDF text...",
          reasoning: "This is mock reasoning for the rule check.",
          confidence: Math.floor(Math.random() * 40) + 60 // Random confidence between 60-100
        });
      }
      
      return res.json({ results });
    }

    for (const rule of rules) {
      console.log(`Checking rule: ${rule}`);
      
      const prompt = `You are an AI Document Checker.
Here is the document text:
${pdfText}

Rule: "${rule}"

Your task:
- Decide PASS or FAIL
- Give EXACT evidence sentence from the PDF
- Give 1-2 sentence reasoning
- Give confidence score (0-100)

Return only JSON:
{
  "rule": "${rule}",
  "status": "pass or fail",
  "evidence": "exact quote from document",
  "reasoning": "brief explanation",
  "confidence": number
}`;

      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
              { role: 'user', content: prompt }
            ],
            response_format: { type: "json_object" }
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error(`AI API error: ${response.status} - ${errorText}`);
          
          if (response.status === 429) {
            return res.status(429).json({ error: 'Rate limit exceeded. Please try again later.' });
          }
          
          if (response.status === 402) {
            return res.status(402).json({ error: 'Payment required. Please check your API key.' });
          }

          throw new Error(`AI API error: ${response.status}`);
        }

        const data = await response.json();
        const content = data.choices[0].message.content;
        const result = JSON.parse(content);
        
        results.push({
          rule: result.rule,
          status: result.status.toLowerCase(),
          evidence: result.evidence,
          reasoning: result.reasoning,
          confidence: result.confidence,
        });

        console.log(`Rule checked: ${result.status}`);
      } catch (error) {
        console.error(`Error checking rule "${rule}":`, error);
        results.push({
          rule,
          status: "fail",
          evidence: "Error processing this rule",
          reasoning: "An error occurred while checking this rule",
          confidence: 0,
        });
      }
    }

    res.json({ results });

  } catch (error) {
    console.error('Error in check-pdf function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    res.status(500).json({ error: errorMessage });
  }
});

function extractTextFromPDF(base64File) {
  try {
    // Remove data URL prefix if present
    const base64Data = base64File.includes(',') 
      ? base64File.split(',')[1] 
      : base64File;
    
    // Decode base64 to bytes
    const pdfBytes = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
    
    // Simple text extraction - looking for text between stream markers
    const decoder = new TextDecoder('utf-8', { fatal: false });
    let text = decoder.decode(pdfBytes);
    
    // Extract text content between BT (Begin Text) and ET (End Text) markers
    const textMatches = text.matchAll(/BT\s+(.*?)\s+ET/gs);
    let extractedText = '';
    
    for (const match of textMatches) {
      const textBlock = match[1];
      // Extract text from Tj or TJ operators
      const tjMatches = textBlock.matchAll(/\((.*?)\)\s*T[jJ]/g);
      for (const tjMatch of tjMatches) {
        extractedText += tjMatch[1] + ' ';
      }
    }
    
    // Fallback: try to extract any readable text
    if (extractedText.trim().length < 50) {
      const readableText = text
        .replace(/[^\x20-\x7E\n]/g, ' ') // Keep only printable ASCII and newlines
        .split(/\s+/)
        .filter(word => word.length > 2)
        .join(' ');
      
      if (readableText.length > extractedText.length) {
        extractedText = readableText;
      }
    }
    
    console.log(`Extracted text length: ${extractedText.length}`);
    
    if (extractedText.trim().length === 0) {
      throw new Error('No text could be extracted from the PDF. The PDF might be image-based or encrypted.');
    }
    
    return extractedText.trim();
  } catch (error) {
    console.error('PDF extraction error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Failed to extract text from PDF: ${errorMessage}`);
  }
}

app.listen(PORT, () => {
  console.log(`PDF Compliance Backend listening on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});