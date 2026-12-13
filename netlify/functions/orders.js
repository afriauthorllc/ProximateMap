import { neon } from "@neondatabase/serverless";

export default async (req) => {
  const sql = neon(process.env.NETLIFY_DATABASE_URL || process.env.DATABASE_URL);
  
  if (req.method === "GET") {
    const orders = await sql`SELECT * FROM orders ORDER BY created_at DESC LIMIT 20`;
    return Response.json(orders);
  }
  if (req.method === "POST") {
    const body = await req.json();
    const result = await sql`
      INSERT INTO orders (business_id, customer, item, price, status)
      VALUES (${body.business_id}, ${body.customer}, ${body.item}, ${body.price}, 'New')
      RETURNING *
    `;
    return Response.json(result[0], { status: 201 });
  }
  if (req.method === "PATCH") {
    const body = await req.json();
    await sql`UPDATE orders SET status = ${body.status} WHERE id = ${body.id}`;
    return Response.json({ ok: true });
  }
  return new Response("Method not allowed", { status: 405 });
};
