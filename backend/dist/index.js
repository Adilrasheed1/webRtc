"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ws_1 = require("ws");
const wss = new ws_1.WebSocketServer({ port: 8080 });
let senderSocket = null;
let receiverSocket = null;
console.log("backend started");
wss.on('connection', function connection(ws) {
    console.log("connected");
    ws.on('message', function message(data) {
        const message = JSON.parse(data);
        if (message.type === "sender") {
            senderSocket = ws;
            console.log("sender connected");
        }
        else if (message.type === "receiver") {
            receiverSocket = ws;
            console.log("receiver connected");
        }
        else if (message.type === "offer") {
            receiverSocket?.send(JSON.stringify({ type: "offer", sdp: message.sdp }));
            console.log("sending offer to receiver");
        }
        else if (message.type === "createAnswer") {
            senderSocket?.send(JSON.stringify({ type: "createAnswer", sdp: message.sdp }));
            console.log("sending answer to sender");
        }
        else if (message.type === "iceCandidate") {
            if (ws === senderSocket) {
                receiverSocket?.send(JSON.stringify({ type: "iceCandidate", candidate: message.candidate }));
            }
            else if (ws === receiverSocket) {
                senderSocket?.send(JSON.stringify({ type: "iceCandidate", candidate: message.candidate }));
            }
        }
    });
});
//# sourceMappingURL=index.js.map