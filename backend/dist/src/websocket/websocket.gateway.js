"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebsocketGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
let WebsocketGateway = class WebsocketGateway {
    server;
    connectedClients = 0;
    handleConnection(client) {
        this.connectedClients++;
        console.log(`WS connected: ${client.id} | Total: ${this.connectedClients}`);
    }
    handleDisconnect(client) {
        this.connectedClients--;
        console.log(`WS disconnected: ${client.id} | Total: ${this.connectedClients}`);
    }
    handleSubscribe(vehicleId, client) {
        client.join(`vehicle:${vehicleId}`);
        return { event: 'subscribed', data: vehicleId };
    }
    handleUnsubscribe(vehicleId, client) {
        client.leave(`vehicle:${vehicleId}`);
    }
    emitTelemetry(vehicleId, data) {
        this.server.to(`vehicle:${vehicleId}`).emit('telemetry', data);
        this.server.emit('telemetry-global', { vehicleId, ...data });
    }
    emitAlert(alert) { this.server.emit('alert', alert); }
    getConnectedClients() { return this.connectedClients; }
};
exports.WebsocketGateway = WebsocketGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], WebsocketGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('subscribe-vehicle'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleSubscribe", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('unsubscribe-vehicle'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], WebsocketGateway.prototype, "handleUnsubscribe", null);
exports.WebsocketGateway = WebsocketGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({ cors: { origin: '*' }, namespace: '/fleet' })
], WebsocketGateway);
//# sourceMappingURL=websocket.gateway.js.map