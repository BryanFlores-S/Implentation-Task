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
      AvailabilityService: new (
        address: string,
        credentials: grpc.ChannelCredentials
      ) => grpc.Client & {
        CheckAvailability: (
          req: { service_id: string; date: string },
          cb: (err: grpc.ServiceError | null, res: unknown) => void
        ) => void;
      };
    };
  };
};

function main() {
  const client = new proto.centralis.availability.AvailabilityService(
    '127.0.0.1:50051',
    grpc.credentials.createInsecure()
  );

  const request = { service_id: 'srv_01', date: '2026-12-08' };
  console.log('Sending gRPC CheckAvailability request:', request);

  client.CheckAvailability(request, (err, response) => {
    if (err) {
      console.error('gRPC error:', err.message);
      process.exit(1);
    }
    console.log('gRPC CheckAvailability response:', JSON.stringify(response, null, 2));
    client.close();
  });
}

main();
