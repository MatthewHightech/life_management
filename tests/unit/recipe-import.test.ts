import { afterEach, describe, expect, it, vi } from "vitest";
import {
  parseRecipeHtml,
  parseIngredientLine,
  assertSafeRecipeUrl,
  importRecipeFromUrl,
  RecipeImportError,
} from "../../packages/recipe-import/src";

const SAMPLE_HTML = `<!doctype html>
<html>
<head>
  <script type="application/ld+json">
  {
    "@context": "https://schema.org/",
    "@type": "Recipe",
    "name": "Test Pancakes",
    "recipeYield": "4 servings",
    "recipeIngredient": [
      "2 cups flour",
      "2 eggs",
      "1 cup milk"
    ],
    "recipeInstructions": [
      { "@type": "HowToStep", "text": "Mix dry ingredients." },
      { "@type": "HowToStep", "text": "Add wet ingredients and cook." }
    ]
  }
  </script>
</head>
<body></body>
</html>`;

const GRAPH_HTML = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebPage", "name": "Page" },
    {
      "@type": "Recipe",
      "name": "Graph Soup",
      "recipeIngredient": ["1 onion", "2 cups broth"],
      "recipeInstructions": "Simmer until soft."
    }
  ]
}
</script>`;

describe("parseIngredientLine", () => {
  it("splits quantity, unit, and name", () => {
    expect(parseIngredientLine("1 cup granulated sugar")).toEqual({
      name: "Granulated Sugar",
      quantity: "1",
      unit: "Cup",
    });
  });

  it("converts fractions to decimals", () => {
    expect(parseIngredientLine("1/2 Cups milk")).toEqual({
      name: "Milk",
      quantity: "0.5",
      unit: "Cups",
    });
    expect(parseIngredientLine("1/4 tsp salt")).toEqual({
      name: "Salt",
      quantity: "0.25",
      unit: "tsp",
    });
  });

  it("handles mixed fractions and quantity-only lines", () => {
    expect(parseIngredientLine("1 1/2 cups flour")).toEqual({
      name: "Flour",
      quantity: "1.5",
      unit: "Cups",
    });
    expect(parseIngredientLine("2 eggs")).toEqual({
      name: "Eggs",
      quantity: "2",
      unit: null,
    });
  });

  it("keeps lines without a leading quantity as the name", () => {
    expect(parseIngredientLine("salt to taste")).toEqual({
      name: "Salt To Taste",
      quantity: null,
      unit: null,
    });
  });
});

describe("recipe import parse", () => {
  it("parses a Schema.org Recipe from JSON-LD", () => {
    const draft = parseRecipeHtml(SAMPLE_HTML, "https://example.com/pancakes");
    expect(draft.name).toBe("Test Pancakes");
    expect(draft.servings).toBe(4);
    expect(draft.ingredients).toEqual([
      { name: "Flour", quantity: "2", unit: "Cups" },
      { name: "Eggs", quantity: "2", unit: null },
      { name: "Milk", quantity: "1", unit: "Cup" },
    ]);
    expect(draft.instructions).toContain("Mix dry ingredients.");
    expect(draft.instructions).toContain("Add wet ingredients and cook.");
    expect(draft.sourceUrl).toBe("https://example.com/pancakes");
  });

  it("finds Recipe nodes inside @graph", () => {
    const draft = parseRecipeHtml(GRAPH_HTML, "https://example.com/soup");
    expect(draft.name).toBe("Graph Soup");
    expect(draft.ingredients).toEqual([
      { name: "Onion", quantity: "1", unit: null },
      { name: "Broth", quantity: "2", unit: "Cups" },
    ]);
    expect(draft.instructions).toBe("Simmer until soft.");
  });

  it("decodes HTML entities in ingredient quantities", () => {
    const html = `<script type="application/ld+json">
    {
      "@type": "Recipe",
      "name": "Entity Cake",
      "recipeIngredient": ["1 &frac34; cups flour", "1&nbsp;egg"],
      "recipeInstructions": "Bake."
    }
    </script>`;
    const draft = parseRecipeHtml(html, "https://example.com/entity-cake");
    expect(draft.ingredients).toEqual([
      { name: "Flour", quantity: "1.75", unit: "Cups" },
      { name: "Egg", quantity: "1", unit: null },
    ]);
  });

  it("rejects pages without recipe structured data", () => {
    expect(() => parseRecipeHtml("<html><body>No recipe</body></html>", "https://example.com")).toThrow(
      RecipeImportError,
    );
  });
});

describe("recipe import url safety", () => {
  it("allows public https URLs", () => {
    expect(assertSafeRecipeUrl("https://www.allrecipes.com/recipe/123").hostname).toBe(
      "www.allrecipes.com",
    );
  });

  it("blocks localhost and private hosts", () => {
    expect(() => assertSafeRecipeUrl("http://localhost/recipe")).toThrow(RecipeImportError);
    expect(() => assertSafeRecipeUrl("http://127.0.0.1/recipe")).toThrow(RecipeImportError);
    expect(() => assertSafeRecipeUrl("http://192.168.1.10/recipe")).toThrow(RecipeImportError);
  });
});

describe("recipe import fetch fallback", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("falls back to a Wayback snapshot when the live page returns 403", async () => {
    const recipeUrl = "https://cookieandkate.com/healthy-apple-muffins-recipe/";
    const snapshotUrl =
      "https://web.archive.org/web/20231203201158/https://cookieandkate.com/healthy-apple-muffins-recipe/";

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const requestUrl = String(input);

        if (requestUrl === recipeUrl) {
          return new Response("blocked", { status: 403, headers: { "content-type": "text/html" } });
        }

        if (requestUrl.startsWith("https://archive.org/wayback/available?")) {
          return Response.json({
            archived_snapshots: {
              closest: {
                available: true,
                status: "200",
                url: snapshotUrl.replace("https://", "http://"),
              },
            },
          });
        }

        if (requestUrl === snapshotUrl) {
          return new Response(SAMPLE_HTML, {
            status: 200,
            headers: { "content-type": "text/html; charset=utf-8" },
          });
        }

        throw new Error(`Unexpected fetch: ${requestUrl}`);
      }),
    );

    const draft = await importRecipeFromUrl(recipeUrl);
    expect(draft.name).toBe("Test Pancakes");
    expect(draft.sourceUrl).toBe(recipeUrl);
  });

  it("keeps the 403 error when no archive snapshot exists", async () => {
    const recipeUrl = "https://example.com/blocked-recipe";

    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const requestUrl = String(input);

        if (requestUrl === recipeUrl) {
          return new Response("blocked", { status: 403, headers: { "content-type": "text/html" } });
        }

        if (requestUrl.startsWith("https://archive.org/wayback/available?")) {
          return Response.json({ archived_snapshots: {} });
        }

        throw new Error(`Unexpected fetch: ${requestUrl}`);
      }),
    );

    await expect(importRecipeFromUrl(recipeUrl)).rejects.toThrow(/blocking automated imports/);
  });
});
