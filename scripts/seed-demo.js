import pg from "pg";
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const q = (t, p) => pool.query(t, p);
const one = async (t, p) => (await q(t, p)).rows[0];
const exists = await one("select count(*)::int c from products");
if (exists.c > 0) { console.log("already seeded"); process.exit(0); }
const sup = {};
for (const [n, num] of [["Nile Furniture Co.", "01012345678"], ["Delta Woodworks", "01112345678"], ["Cairo Upholstery", "01212345678"]])
  sup[n] = (await one("insert into suppliers(name, number) values($1,$2) returning id", [n, num])).id;
const mats = { fabrics: ["Velvet Grey", "Linen Beige", "Leather Brown"], eshra: ["Oak Veneer", "Walnut Veneer"], paintings: ["Matte White", "Gloss Black"], marbles: ["Carrara White", "Nero Marquina"], glass: ["Clear Tempered", "Smoked Glass"] };
const ids = {};
for (const [t, names] of Object.entries(mats)) { ids[t] = []; for (const n of names) ids[t].push((await one(`insert into ${t}(name) values($1) returning id`, [n])).id); }
const prods = [
  [1, "Aurora Sofa 3-Seater", "Three-seater sofa with solid wood frame", "Cairo Upholstery", { fabrics: [0, 1], paintings: [0] }],
  [2, "Marble Dining Table", "Six-person dining table, marble top", "Nile Furniture Co.", { marbles: [0, 1], eshra: [0] }],
  [3, "Glass Coffee Table", "Tempered glass top with black frame", "Delta Woodworks", { glass: [0, 1], paintings: [1] }],
  [4, "Walnut Wardrobe", "Four-door wardrobe, walnut veneer", "Delta Woodworks", { eshra: [1], paintings: [0] }],
];
const pid = {};
const link = { fabrics: ["product_fabrics", "fabric_id"], eshra: ["product_eshra", "eshra_id"], paintings: ["product_paintings", "painting_id"], marbles: ["product_marbles", "marble_id"], glass: ["product_glass", "glass_id"] };
for (const [num, name, desc, s, m] of prods) {
  const id = (await one("insert into products(product_id,name,description,supplier_id) values($1,$2,$3,$4) returning id", [num, name, desc, sup[s]])).id;
  pid[num] = { id, s: sup[s] };
  for (const [t, idx] of Object.entries(m)) for (const i of idx) await q(`insert into ${link[t][0]}(product_id,${link[t][1]}) values($1,$2)`, [id, ids[t][i]]);
}
const orders = [[1001, "New", [[1, 2], [3, 1]]], [1002, "manufacturing", [[2, 1]]], [1003, "Done", [[4, 2], [1, 1]]], [1004, "finished", [[3, 3]]]];
const day = 86400000;
for (const [num, status, items] of orders) {
  const o = (await one("insert into orders(order_id,status) values($1,$2) returning id", [num, status])).id;
  let pos = 0;
  for (const [p, qty] of items) await q("insert into order_items(order_id,product_id,supplier_id,description,quantity,position) values($1,$2,$3,$4,$5,$6)", [o, pid[p].id, pid[p].s, "Custom finish per customer request", qty, pos++]);
  await q("insert into order_status_history(order_id,status,date) values($1,$2,$3)", [o, "New", new Date(Date.now() - 10 * day)]);
  if (status !== "New") await q("insert into order_status_history(order_id,status,date) values($1,$2,$3)", [o, status, new Date(Date.now() - 3 * day)]);
  const base = Date.now();
  await q("insert into order_status_sla(order_id,status,due_date,green_date,orange_date,red_date) values($1,$2,$3,$4,$5,$6)", [o, status, new Date(base + 7 * day), new Date(base + 3 * day), new Date(base + 5 * day), new Date(base + 7 * day)]);
}
console.log("seeded");
await pool.end();
