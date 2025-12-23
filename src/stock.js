// src/stock.js

export default {
  async fetch(request, env) {
    try {
      // ★ 棚卸アプリ(79) からレコード取得
      const apiUrl =
        `${env.KINTONE_BASE_URL}/k/v1/records.json` +
        `?app=${env.KINTONE_STOCK_APP_ID}`;

      const res = await fetch(apiUrl, {
        method: "GET",
        headers: {
          "X-Cybozu-API-Token": env.KINTONE_STOCK_APP_TOKEN,
          "Content-Type": "application/json"
        }
      });

      // まずはテキストとして受け取る（デバッグしやすくするため）
      const rawText = await res.text();

      let data;
      try {
        data = JSON.parse(rawText);
      } catch (e) {
        // kintone からJSON以外が返ってきたとき
        return new Response(
          `Kintone response is not JSON.\nstatus=${res.status}\nraw=${rawText}`,
          { status: 500 }
        );
      }

      // records がない/配列じゃないときは、そのまま返してあげる
      if (!data.records || !Array.isArray(data.records)) {
        return Response.json(
          {
            message: "Kintone did not return 'records'.",
            status: res.status,
            raw: data
          },
          { status: 500 }
        );
      }

      // ★ 棚卸アプリのフィールド定義（ひよりが教えてくれたやつ）
      //  - item_code
      //  - item_name
      //  - physical_qty
      //  - inventory_date
      const items = data.records.map((rec) => ({
        item_code: rec.item_code?.value ?? null,
        item_name: rec.item_name?.value ?? null,
        physical_qty: rec.physical_qty
          ? Number(rec.physical_qty.value)
          : null,
        inventory_date: rec.inventory_date?.value ?? null
      }));

      return Response.json({
        message: "stock fetched",
        count: items.length,
        items
      });
    } catch (err) {
      // Worker 自体で例外が出たとき
      return new Response(`Worker error: ${err.message}`, { status: 500 });
    }
  }
};
