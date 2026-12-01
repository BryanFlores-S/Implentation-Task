import path from 'path';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

const PROTO_PATH = path.join(__dirname, 'availability.proto');

const packageDef = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const proto = grpc.loadPackageDefinition(packageDef) as unknown as {
  centralis: {
    availability: {
      AvailabilityService: grpc.ServiceClientConstructor & {
        service: grpc.ServiceDefinition;
      };
    };
  };
};

interface AvailabilityRequest {
  service_id: string;
  date: string;
}

function checkAvailability(
  call: grpc.ServerUnaryCall<AvailabilityRequest, unknown>,
  callback: grpc.sendUnaryData<unknown>
) {
  const { service_id, date } = call.request;
  const openSlots = ['09:00', '10:30', '14:00', '16:00'];

  callback(null, {
    service_id: service_id || 'srv_01',
    date: date || '2026-12-08',
    available: true,
    open_slots: openSlots,
  });
}

function main() {
  const server = new grpc.Server();
  server.addService(proto.centralis.availability.AvailabilityService.service, {
    CheckAvailability: checkAvailability,
  });

  const address = '127.0.0.1:50051';
  server.bindAsync(address, grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) {
      console.error('Failed to bind gRPC server:', err);
      process.exit(1);
    }
    console.log(`gRPC AvailabilityService listening on ${address} (port ${port})`);
  });
}

main();
