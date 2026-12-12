import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { DEMO_VENDORS, VENDOR_CATEGORIES } from './src/shared/vendors.ts';
import {
  CATEGORY_BUDGET_SHARES,
  formatIDR,
  rankVendors,
} from './src/shared/matching.ts';
import type {
  AIPlanResponse,
  VendorCategory,
  WeddingPreferences,
} from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function validatePreferences(raw: unknown): WeddingPreferences | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  const weddingDate = typeof p.weddingDate === 'string' ? p.weddingDate.trim() : '';
  const city = typeof p.city === 'string' ? p.city.trim() : '';
  const totalBudget = Number(p.totalBudget);
  const guestCount = Number(p.guestCount);
  const concept = typeof p.concept === 'string' ? p.concept.trim() : '';
  const venueType = typeof p.venueType === 'string' ? p.venueType.trim() : '';
  const coupleNames =
    typeof p.coupleNames === 'string' && p.coupleNames.trim().length > 0
      ? p.coupleNames.trim().slice(0, 80)
      : 'Bride & Groom';

  if (
    !weddingDate ||
    !city ||
    !concept ||
    !venueType ||
    !Number.isFinite(totalBudget) ||
    totalBudget < 10_000_000 ||
    !Number.isFinite(guestCount) ||
    guestCount < 10
  ) {
    return null;
  }

  return {
    coupleNames,
    weddingDate,
    city: city as WeddingPreferences['city'],
    totalBudget: Math.round(totalBudget),
    guestCount: Math.round(guestCount),
    concept: concept as WeddingPreferences['concept'],
    venueType: venueType as WeddingPreferences['venueType'],
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'weddikuh-api' });
  });

  app.get('/api/vendors', (_req, res) => {
    res.json({
      vendors: DEMO_VENDORS,
      categories: VENDOR_CATEGORIES,
      isDemo: true,
    });
  });

  app.post('/api/ai/plan', async (req, res) => {
    const prefs = validatePreferences(req.body?.preferences);
    if (!prefs) {
      res.status(400).json({
        error:
          'Please complete all required wedding preferences (date, city, IDR budget >= 10,000,000, guest count >= 10, concept, and venue type).',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const selectedVendorIds: string[] = Array.isArray(req.body?.selectedVendorIds)
      ? req.body.selectedVendorIds.filter((id: unknown): id is string => typeof id === 'string')
      : [];

    const ranked = rankVendors(DEMO_VENDORS, prefs);
    const eligible = ranked.filter((m) => m.eligible);
    const excluded = ranked.filter((m) => !m.eligible);

    const selectedVendors = DEMO_VENDORS.filter((v) => selectedVendorIds.includes(v.id));
    const selectedTotal = selectedVendors.reduce((acc, v) => acc + v.price, 0);

    const eligibleCatalogForAI = eligible.map((m) => ({
      id: m.vendor.id,
      name: m.vendor.name,
      category: m.vendor.category,
      price_idr: m.vendor.price,
      price_formatted: formatIDR(m.vendor.price),
      price_note: m.vendor.priceNote,
      city: m.vendor.city,
      rating: m.vendor.rating,
      capacity: m.vendor.capacity ?? null,
      venue_type: m.vendor.venueType ?? null,
      available_dates: m.vendor.availableDates,
      match_score: m.breakdown.totalScore,
      match_breakdown: m.breakdown,
    }));

    const excludedSummary = excluded.map((m) => ({
      id: m.vendor.id,
      name: m.vendor.name,
      category: m.vendor.category,
      reason: m.exclusionReason,
    }));

    const baselineAllocations = VENDOR_CATEGORIES.map((cat) => ({
      category: cat,
      suggested_share_pct: Math.round((CATEGORY_BUDGET_SHARES[cat] ?? 0.1) * 100),
      suggested_idr: Math.round(prefs.totalBudget * (CATEGORY_BUDGET_SHARES[cat] ?? 0.1)),
    }));

    const promptPayload = {
      couple_preferences: {
        ...prefs,
        total_budget_formatted: formatIDR(prefs.totalBudget),
      },
      currently_selected_vendors: selectedVendors.map((v) => ({
        id: v.id,
        name: v.name,
        category: v.category,
        price_idr: v.price,
      })),
      currently_selected_spend_idr: selectedTotal,
      baseline_category_allocations: baselineAllocations,
      eligible_vendors_catalog: eligibleCatalogForAI,
      excluded_vendors_by_rules: excludedSummary,
    };

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: JSON.stringify(promptPayload),
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction:
            'You are Weddikuh, an expert Indonesian wedding planner assistant. ' +
            'Analyze the couple preferences, budget in Indonesian Rupiah (IDR), guest count, city, and concept. ' +
            'CRITICAL DATA INTEGRITY RULES: ' +
            '1. You MUST ONLY recommend vendors from eligible_vendors_catalog using their exact vendor_id, vendor_name, and category. ' +
            '2. NEVER invent vendor prices, ratings, addresses, capacities, or availability dates. Only cite exact figures from eligible_vendors_catalog. ' +
            '3. Explain the deterministic match_score and match_breakdown clearly in match_explanation rather than fabricating your own score. ' +
            '4. Identify real budget constraints (for example if the couple budget is tight for the guest count or selected city, or if selected vendors exceed budget) and suggest concrete alternative vendors from eligible_vendors_catalog using alternative_vendor_id. ' +
            '5. Provide practical Indonesian wedding planning checklist tasks (covering KUA/civil registration, lamaran/family meeting, bridal fitting, tasting, technical meeting, akad & resepsi). ' +
            '6. Ensure budget_allocation percentages sum cleanly to 100 and amount_idr aligns with the couple totalBudget.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              wedding_summary: {
                type: Type.STRING,
                description:
                  'Concise, warm executive wedding planning proposal tailored to the couple preferences and Indonesian context.',
              },
              budget_allocation: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    percentage: { type: Type.NUMBER },
                    amount_idr: { type: Type.NUMBER },
                    rationale: { type: Type.STRING },
                  },
                  required: ['category', 'percentage', 'amount_idr', 'rationale'],
                },
              },
              recommended_categories: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    priority: { type: Type.STRING },
                    reason: { type: Type.STRING },
                  },
                  required: ['category', 'priority', 'reason'],
                },
              },
              planning_checklist: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    phase: { type: Type.STRING },
                    task: { type: Type.STRING },
                    timeframe: { type: Type.STRING },
                  },
                  required: ['id', 'phase', 'task', 'timeframe'],
                },
              },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    vendor_id: { type: Type.STRING },
                    vendor_name: { type: Type.STRING },
                    category: { type: Type.STRING },
                    match_explanation: { type: Type.STRING },
                    why_it_fits: { type: Type.STRING },
                  },
                  required: [
                    'vendor_id',
                    'vendor_name',
                    'category',
                    'match_explanation',
                    'why_it_fits',
                  ],
                },
              },
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    title: { type: Type.STRING },
                    detail: { type: Type.STRING },
                    alternative_vendor_id: { type: Type.STRING },
                  },
                  required: ['type', 'title', 'detail'],
                },
              },
            },
            required: [
              'wedding_summary',
              'budget_allocation',
              'recommended_categories',
              'planning_checklist',
              'recommendations',
              'suggestions',
            ],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as Omit<AIPlanResponse, 'generatedAt'>;

      const eligibleById = new Map(eligible.map((m) => [m.vendor.id, m.vendor]));
      const validCategories = new Set<string>(VENDOR_CATEGORIES);

      const sanitizedRecommendations = (parsed.recommendations ?? [])
        .filter((rec) => eligibleById.has(rec.vendor_id))
        .map((rec) => {
          const authoritative = eligibleById.get(rec.vendor_id)!;
          return {
            vendor_id: authoritative.id,
            vendor_name: authoritative.name,
            category: authoritative.category,
            match_explanation: rec.match_explanation,
            why_it_fits: rec.why_it_fits,
          };
        });

      const sanitizedSuggestions = (parsed.suggestions ?? []).map((sug) => {
        const validAlt =
          sug.alternative_vendor_id && eligibleById.has(sug.alternative_vendor_id)
            ? sug.alternative_vendor_id
            : undefined;
        const typeNorm =
          sug.type === 'budget_constraint' ||
          sug.type === 'alternative' ||
          sug.type === 'timeline_tip'
            ? sug.type
            : 'timeline_tip';
        return {
          type: typeNorm as 'budget_constraint' | 'alternative' | 'timeline_tip',
          title: sug.title,
          detail: sug.detail,
          alternative_vendor_id: validAlt,
        };
      });

      const sanitizedBudgetAllocation = (parsed.budget_allocation ?? []).map((item) => ({
        category: (validCategories.has(item.category)
          ? item.category
          : 'Wedding Venue') as VendorCategory,
        percentage: Math.max(0, Math.min(100, Math.round(Number(item.percentage) || 0))),
        amount_idr: Math.max(0, Math.round(Number(item.amount_idr) || 0)),
        rationale: item.rationale,
      }));

      const sanitizedRecommendedCategories = (parsed.recommended_categories ?? []).map(
        (item) => ({
          category: (validCategories.has(item.category)
            ? item.category
            : 'Wedding Venue') as VendorCategory,
          priority: (item.priority === 'Essential' ||
          item.priority === 'High' ||
          item.priority === 'Optional'
            ? item.priority
            : 'High') as 'Essential' | 'High' | 'Optional',
          reason: item.reason,
        })
      );

      const result: AIPlanResponse = {
        wedding_summary: parsed.wedding_summary || '',
        budget_allocation: sanitizedBudgetAllocation,
        recommended_categories: sanitizedRecommendedCategories,
        planning_checklist: (parsed.planning_checklist ?? []).map((item, idx) => ({
          id: item.id || `ai-chk-${idx + 1}`,
          phase: item.phase || 'Preparation',
          task: item.task,
          timeframe: item.timeframe || 'Before Wedding',
        })),
        recommendations: sanitizedRecommendations,
        suggestions: sanitizedSuggestions,
        generatedAt: new Date().toISOString(),
      };

      res.json(result);
    } catch (err: unknown) {
      const errorObj = err as { status?: number; message?: string };
      const message = errorObj?.message || 'Failed to generate AI wedding plan.';
      const status = typeof errorObj?.status === 'number' ? errorObj.status : 500;
      console.error('Gemini /api/ai/plan error:', message);
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: message,
      });
    }
  });

  const distDir = path.resolve(__dirname, 'dist');
  const hasDistBuild = fs.existsSync(path.join(distDir, 'index.html'));
  const isDev =
    process.env.NODE_ENV === 'development' ||
    (process.env.NODE_ENV !== 'production' && !hasDistBuild);

  if (isDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Weddikuh server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
