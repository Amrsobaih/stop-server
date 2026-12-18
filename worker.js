// Stop game relay server: WebSocket rooms via Durable Object
export class Room {
  constructor(state){ this.state = state; }
  async fetch(request){
    if (request.headers.get("Upgrade") !== "websocket")
      return new Response("websocket only", { status: 426 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.state.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }
  async webSocketMessage(ws, message){
    for (const other of this.state.getWebSockets())
      if (other !== ws) { try { other.send(message); } catch(e){} }
  }
  async webSocketClose(ws){ try { ws.close(); } catch(e){} }
  async webSocketError(ws){ try { ws.close(); } catch(e){} }
}
export default {
  async fetch(request, env){
    const url = new URL(request.url);
    const m = url.pathname.match(/^\/room\/(\d{4})$/);
    if (url.pathname === "/") return new Response("stop-server ok", { headers: {"Access-Control-Allow-Origin":"*"} });
    if (!m) return new Response("not found", { status: 404 });
    const id = env.ROOMS.idFromName(m[1]);
    return env.ROOMS.get(id).fetch(request);
  }
};
