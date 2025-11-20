import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CheckResult {
  rule: string;
  status: "pass" | "fail";
  evidence: string;
  reasoning: string;
  confidence: number;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { file, fileName, rules } = await req.json();
    console.log(`Processing PDF: ${fileName} with ${rules.length} rules`);

    // Extract text from PDF
    const pdfText = await extractTextFromPDF(file);
    console.log(`Extracted ${pdfText.length} characters from PDF`);

    // Check each rule using LLM
    const results: CheckResult[] = [];
    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');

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
            model: 'gpt-4o-mini',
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
            return new Response(
              JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
              { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          
          if (response.status === 402) {
            return new Response(
              JSON.stringify({ error: 'Payment required. Please check your API key.' }),
              { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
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

    return new Response(
      JSON.stringify({ results }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in check-pdf function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function extractTextFromPDF(base64File: string): Promise<string> {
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