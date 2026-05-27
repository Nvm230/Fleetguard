import {
  WebSocketGateway, WebSocketServer, SubscribeMessage,
  MessageBody, ConnectedSocket, OnGatewayConnection, OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/fleet' })
export class WebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private connectedClients = 0;

  handleConnection(client: Socket) {
    this.connectedClients++;
    console.log(`WS connected: ${client.id} | Total: ${this.connectedClients}`);
  }
  handleDisconnect(client: Socket) {
    this.connectedClients--;
    console.log(`WS disconnected: ${client.id} | Total: ${this.connectedClients}`);
  }
  @SubscribeMessage('subscribe-vehicle')
  handleSubscribe(@MessageBody() vehicleId: string, @ConnectedSocket() client: Socket) {
    client.join(`vehicle:${vehicleId}`);
    return { event: 'subscribed', data: vehicleId };
  }
  @SubscribeMessage('unsubscribe-vehicle')
  handleUnsubscribe(@MessageBody() vehicleId: string, @ConnectedSocket() client: Socket) {
    client.leave(`vehicle:${vehicleId}`);
  }
  emitTelemetry(vehicleId: string, data: any) {
    this.server.to(`vehicle:${vehicleId}`).emit('telemetry', data);
    this.server.emit('telemetry-global', { vehicleId, ...data });
  }
  emitAlert(alert: any) { this.server.emit('alert', alert); }
  getConnectedClients() { return this.connectedClients; }
}
