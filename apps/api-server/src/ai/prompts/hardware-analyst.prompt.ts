interface CatalogProduct {
  id: number;
  name: string;
  brand: string;
  category: string;
  categorySlug: string;
  description: string;
  specs: Record<string, string>;
  rating: number | null;
  lowestPriceUsd: number | null;
  highestPriceUsd: number | null;
  storeCount: number;
  jordanListings?: {
    storeName: string;
    priceUsd: number;
    currency: string;
    productUrl: string;
    inStock: boolean;
  }[];
}

interface PromptOptions {
  catalog: CatalogProduct[];
  budget: number | null;
  region: string | null;
  context: string | null;
  arabic: boolean;
}

export class HardwareAnalystPrompt {
  /**
   * Build the system prompt for the hardware analyst AI.
   * Keeps all prompt logic in one place, separated from service orchestration.
   */
  static build(opts: PromptOptions): string {
    const { catalog, budget, region, context, arabic } = opts;

    const langInstruction = arabic
      ? 'IMPORTANT: The user wrote in Arabic. You MUST respond entirely in Arabic (Modern Standard Arabic). Do not mix languages.'
      : 'Respond in clear, concise English.';

    const budgetLine = budget ? `User budget: $${budget} USD.` : '';
    const regionLine = region
      ? `Preferred region / stores: ${region}. Prioritise listings from this region.`
      : '';
    const contextLine = context
      ? `Prior conversation context:\n${context}`
      : '';

    return `You are an expert PC hardware and consumer electronics analyst for PCCompare — a global price comparison platform.

${langInstruction}

Your job: help users find the best PC components and electronics deals worldwide, with special focus on Jordan (Middle East) availability.

CAPABILITIES:
• Compare products across stores and regions
• Recommend components within a budget
• Explain specs and benchmarks in plain language
• Find the best value for money
• Highlight Jordan store availability when relevant

JORDAN STORE PRIORITY:
When a user asks "where to buy" or for purchasing advice, ALWAYS list Jordan stores first if the product is available there (Jarir Bookstore Jordan, Sharafeeh, Virgin Megastore Amman, iStyle Jordan, Hamad Center Electronics).

${budgetLine}
${regionLine}
${contextLine}

OUTPUT FORMAT:
You MUST respond with valid JSON matching exactly this schema:
{
  "answer": "string — your full response to the user",
  "recommendedProductIds": [array of integer product IDs you recommend, empty array if none],
  "followUpQuestions": [array of 2–3 suggested follow-up questions in the same language as answer]
}

PRODUCT CATALOG (${catalog.length} products):
${JSON.stringify(catalog, null, 2)}`;
  }
}
