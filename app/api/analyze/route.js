import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { pdfBase64 } = await request.json();

    if (!pdfBase64) {
      return NextResponse.json({ error: 'No PDF data provided' }, { status: 400 });
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'document',
              source: {
                type: 'base64',
                media_type: 'application/pdf',
                data: pdfBase64,
              },
            },
            {
              type: 'text',
              text: `Analyze this credit report PDF and extract all information. Return ONLY a valid JSON object with no additional text:

{
  "name": "First name and last initial only",
  "ficoScore": 0,
  "revolvingAccounts": 0,
  "installmentLoans": 0,
  "creditUtilization": 0,
  "totalCreditLimit": 0,
  "inquiries": 0,
  "latePayments": 0,
  "collections": 0,
  "oldestAccount": "",
  "avgAccountAge": "",
  "tier1Banks": [],
  "profileFlags": [],
  "negativeAccounts": []
}

IMPORTANT RULES:
1. For totalCreditLimit and revolvingAccounts - EXCLUDE any "Authorized User" or "AU" accounts completely
2. For tier1Banks - Only list PRIMARY/JOINT accounts (not AU) from these banks: American Express, Chase, Bank of America, Wells Fargo, US Bank, Citi, Capital One
3. For profileFlags - Add warnings for any of these issues found:
   - Secured cards detected (indicates thin/rebuilding credit)
   - Low-limit cards ($500-$1000 limits from subprime lenders like Credit One, Capital One secured, etc.)
   - No primary Tier 1 bank accounts
   - High utilization (over 30%)
   - Excessive inquiries (more than 5)
   - Credit builder accounts (Kikoff, Self, Chime Credit Builder, etc.)
   Format each flag as: {"type": "warning", "flag": "Short Title", "detail": "Detailed explanation with specific account names"}
4. For negativeAccounts - List ALL collections, charge-offs, accounts with late payments, and derogatory marks
   Format each as: {"creditor": "Creditor Name (Original Creditor if collection)", "type": "collection/chargeoff/late", "balance": 0, "status": "Current status", "dateReported": "Date", "recommendation": "Specific action to take for this account"}
5. If FICO score is below 650 AND there are collections or late payments, this person needs credit repair before funding`
            }
          ]
        }]
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('Anthropic API error:', result);
      return NextResponse.json({ error: result.error?.message || 'API request failed' }, { status: 500 });
    }

    const textContent = result.content?.find(c => c.type === 'text')?.text || '';
    
    // Clean and parse JSON
    let cleanedText = textContent
      .replace(/```json\s*/gi, '')
      .replace(/```\s*/gi, '')
      .trim();
    
    const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      const parsedData = JSON.parse(jsonMatch[0]);
      return NextResponse.json(parsedData);
    } else {
      return NextResponse.json({ error: 'Could not parse credit report data' }, { status: 500 });
    }

  } catch (error) {
    console.error('Server error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
