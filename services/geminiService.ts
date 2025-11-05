
import { GoogleGenAI, Type } from "@google/genai";
import type { ShoppingSuggestion, ShoppingListItemWithDetails, Store } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const scanBarcode = async (base64Image: string): Promise<string | null> => {
  try {
    // FIX: Directly use ai.models.generateContent as per Gemini API guidelines.
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: 'Please read the barcode from this image and return only the numerical code. If you cannot find a barcode or the image is unclear, return the word "null".',
          },
        ],
      }
    });
    
    const result = response.text.trim();
    return result === 'null' ? null : result;

  } catch (error) {
    console.error("Error scanning barcode with Gemini:", error);
    return null;
  }
};


export const generateShoppingSuggestion = async (shoppingList: ShoppingListItemWithDetails[], stores: Store[]): Promise<ShoppingSuggestion> => {
  const priceData = shoppingList.map(item => {
    if (!item.product) return null;
    
    const variantsWithPrices = item.product.variants.map(variant => {
        const pricesByStore = variant.prices.map(p => {
            const store = stores.find(s => s.id === p.storeId);
            if (!store || p.history.length === 0) return null;
            const latestPrice = p.history.reduce((latest, current) => new Date(current.date) > new Date(latest.date) ? current : latest);
            return {
                storeName: store.name,
                price: latestPrice.price
            };
        }).filter((p): p is { storeName: string; price: number } => p !== null);

        return {
            weight: variant.weight,
            unit: variant.unit,
            prices: pricesByStore
        }
    }).filter(v => v.prices.length > 0);
    
    return {
        productName: item.product.name,
        variants: variantsWithPrices
    };
  }).filter(p => p !== null && p.variants.length > 0);

  const prompt = `
    You are a shopping assistant. Based on the following shopping list (with required quantities) and product data (with available package variants and their prices), generate the most cost-effective shopping plan.

    Shopping List:
    ${shoppingList.map(item => `- ${item.product?.name} (Required: ${item.totalQuantity}${item.unit})`).join('\n')}

    Product & Price Data:
    ${JSON.stringify(priceData, null, 2)}

    Your task is to:
    1. For each item on the shopping list, determine the cheapest combination of available product variants to buy that meets or exceeds the required quantity. For example, if 900g are required and 500g and 1kg packs are available, you should compare buying one 1kg pack vs. two 500g packs and choose the cheaper option.
    2. Group the items to be purchased by the store where their best price is found.
    3. For each item in the plan, describe exactly what to buy (e.g., "1 x 1kg pack", "2 x 500g packs").
    4. Calculate the total cost for the items at each recommended store.
    5. Provide a final grand total cost for the entire shopping trip.
    6. Ensure the output is a valid JSON object matching the provided schema. If a product has no price data, it should be omitted from the plan.
  `;

  // FIX: Directly use ai.models.generateContent as per Gemini API guidelines.
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          plan: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                storeName: { type: Type.STRING },
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      productName: { type: Type.STRING },
                      variantDescription: { type: Type.STRING, description: "Description of what to buy, e.g., '2 x 500g packs'" },
                      price: { type: Type.NUMBER, description: "Total price for this line item" },
                    },
                    required: ["productName", "variantDescription", "price"],
                  },
                },
                storeTotal: { type: Type.NUMBER },
              },
              required: ["storeName", "items", "storeTotal"],
            },
          },
          grandTotal: { type: Type.NUMBER },
        },
        required: ["plan", "grandTotal"],
      },
    }
  });
  
  const jsonResponse = JSON.parse(response.text);
  return jsonResponse as ShoppingSuggestion;
};