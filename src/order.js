export default {
  async fetch(request, env) {

    const body = await request.json();
    const orders = body.orders ?? [];

    const url = `${env.KINTONE_BASE_URL}/k/v1/records.json`;

    const records = orders.map(o => ({
      order_id: { value: `PO-${Date.now()}` },
      order_date: { value: new Date().toISOString().split("T")[0] },
      item_code: { value: o.item_code },
      item_name: { value: o.item_name },
      order_qty: { value: o.order_qty },
      auto_or_manual: { value: "自動" },
      order_status: { value: "発注済み" }
    }));

    await fetch(url, {
      method: "POST",
      headers: {
        "X-Cybozu-API-Token": env.KINTONE_ORDER_APP_TOKEN,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        app: env.KINTONE_ORDER_APP_ID,
        records
      })
    });

    return Response.json({
      message: "order created",
      count: records.length
    });
  }
};
