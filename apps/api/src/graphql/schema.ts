import { buildSchema } from 'graphql';
import { createHandler } from 'graphql-http/lib/use/express';

const schema = buildSchema(`
  type ServiceItem {
    id: ID!
    name: String!
    durationMinutes: Int!
    price: Float!
  }

  type QuickReservation {
    id: ID!
    clientName: String!
    serviceId: ID!
    status: String!
  }

  type Query {
    services: [ServiceItem!]!
  }

  type Mutation {
    createQuickReservation(clientName: String!, serviceId: ID!): QuickReservation!
  }
`);

const servicesData = [
  { id: 'srv_01', name: 'Academic Advising Session', durationMinutes: 30, price: 0.0 },
  { id: 'srv_02', name: 'Technical Architecture Review', durationMinutes: 45, price: 25.0 },
];

const rootValue = {
  services: () => servicesData,
  createQuickReservation: ({ clientName, serviceId }: { clientName: string; serviceId: string }) => ({
    id: `gql_apt_${Date.now()}`,
    clientName,
    serviceId,
    status: 'PENDING',
  }),
};

export const graphqlRouter = createHandler({
  schema,
  rootValue,
});