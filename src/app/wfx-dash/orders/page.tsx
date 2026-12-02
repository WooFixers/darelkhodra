import { desc } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import {
  OrdersAdmin,
  type AdminOrder,
  type AdminOrderItem,
} from "@/components/admin/OrdersAdmin";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const rows = await db
    .select()
    .from(orders)
    .orderBy(desc(orders.created_at), desc(orders.id));

  const parsed: AdminOrder[] = rows.map((row) => {
    let items: AdminOrderItem[] = [];
    try {
      items = JSON.parse(row.items_json) as AdminOrderItem[];
    } catch {
      items = [];
    }
    return {
      id: row.id,
      customer_name: row.customer_name,
      address: row.address,
      note: row.note,
      items,
      locale: row.locale,
      status: row.status,
      created_at: row.created_at.toISOString(),
    };
  });

  return <OrdersAdmin orders={parsed} />;
}
