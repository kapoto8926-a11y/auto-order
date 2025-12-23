export default {
  async fetch(request) {
    return Response.json({
      message: "log endpoint OK",
      time: Date.now()
    });
  }
};
