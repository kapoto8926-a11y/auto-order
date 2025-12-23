export default {
  async fetch(request, env) {
    const url = `${env.KINTONE_BASE_URL}/k/v1/records.json?app=${env.KINTONE_STOCK_APP_ID}`;

    const res = await fetch(url, {
      method: "GET",
      headers: {
        "X-Cybozu-API-Token": env.KINTONE_TOKEN,
        "Content-Type": "application/json"
      }
    });

    const data = await res.json();

    const stockList = data.records.map(item => ({
      name: item.品名.value,
      stock: Number(item.在庫数.value),
      min: Number(item.最小値.value),
    }));

    return Response.json({
      message: "stock list fetched",
      items: stockList,
      now: Date.now()
    });
  }
};
