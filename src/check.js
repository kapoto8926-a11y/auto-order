export default {
  async fetch(request, env) {

    // --- 棚卸（79） ---
    const stockUrl = `${env.KINTONE_BASE_URL}/k/v1/records.json?app=${env.KINTONE_STOCK_APP_ID}`;
    const stockRes = await fetch(stockUrl, {
      method: "GET",
      headers: {
        "X-Cybozu-API-Token": env.KINTONE_STOCK_APP_TOKEN,
        "Content-Type": "application/json"
      }
    });
    const stockData = await stockRes.json();
    const stocks = stockData.records.map(r => ({
      item_code: r.item_code.value,
      physical_qty: Number(r.physical_qty.value)
    }));

    // --- 品名マスタ（78） ---
    const masterUrl = `${env.KINTONE_BASE_URL}/k/v1/records.json?app=${env.KINTONE_MASTER_APP_ID}`;
    const masterRes = await fetch(masterUrl, {
      method: "GET",
      headers: {
        "X-Cybozu-API-Token": env.KINTONE_MASTER_APP_TOKEN,
        "Content-Type": "application/json"
      }
    });
    const masterData = await masterRes.json();
    const masters = masterData.records.map(r => ({
      item_code: r.item_code.value,
      item_name: r.item_name.value,
      safety_stock: Number(r.safety_stock.value),
      order_lot: Number(r.order_lot.value),
      supplier_email: r.supplier_email.value
    }));

    // --- 判定（在庫 < 安全在庫） ---
    const needOrders = [];

    stocks.forEach(stock => {
      const m = masters.find(x => x.item_code === stock.item_code);
      if (!m) return;

      if (stock.physical_qty < m.safety_stock) {
        needOrders.push({
          item_code: m.item_code,
          item_name: m.item_name,
          order_qty: m.order_lot,
          supplier_email: m.supplier_email
        });
      }
    });

    return Response.json({
      message: "check OK",
      needOrders
    });
  }
};
