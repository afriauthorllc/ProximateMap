import { neon } from "@neondatabase/serverless";

export default async (req) => {
  const sql = neon(process.env.NETLIFY_DATABASE_URL || process.env.DATABASE_URL);
  
  // GET /api/businesses?q=braids&area=Ntinda&category=Salon
  if (req.method === "GET") {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") || "";
    const area = url.searchParams.get("area") || "";
    const category = url.searchParams.get("category") || "";

    let businesses;
    if (q || area || category) {
      businesses = await sql`
        SELECT * FROM businesses
        WHERE (${q} = '' OR name ILIKE ${'%' + q + '%'} OR category ILIKE ${'%' + q + '%'} OR description ILIKE ${'%' + q + '%'} OR unit ILIKE ${'%' + q + '%'})
        AND (${area} = '' OR area = ${area})
        AND (${category} = '' OR category = ${category})
        ORDER BY rating DESC
      `;
    } else {
      businesses = await sql`SELECT * FROM businesses ORDER BY rating DESC`;
    }
    return Response.json(businesses);
  }

  // POST /api/businesses — Add Your Business form
  if (req.method === "POST") {
    const body = await req.json();
    const emojiMap = { Salon: "💇", Restaurant: "🍽️", "Boda / Taxi": "🏍️", Cobbler: "👞", Delivery: "🛵", "Mobile Money": "💰", Other: "🏪" };
    const result = await sql`
      INSERT INTO businesses (name, category, area, phone, price, unit, description, emoji)
      VALUES (${body.name}, ${body.category}, ${body.area}, ${body.phone}, ${body.price || 5000}, ${body.unit || body.category}, ${body.description || ''}, ${emojiMap[body.category] || '🏪'})
      RETURNING *
    `;
    return Response.json(result[0], { status: 201 });
  }

  return new Response("Method not allowed", { status: 405 });
};
