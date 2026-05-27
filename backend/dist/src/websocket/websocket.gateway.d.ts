import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
export declare class WebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
    server: Server;
    private connectedClients;
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleSubscribe(vehicleId: string, client: Socket): {
        event: string;
        data: string;
    };
    handleUnsubscribe(vehicleId: string, client: Socket): void;
    emitTelemetry(vehicleId: string, data: any): void;
    emitAlert(alert: any): void;
    getConnectedClients(): number;
}
