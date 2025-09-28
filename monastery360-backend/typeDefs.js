import { gql } from "graphql-tag";

const typeDefs = gql`
  type Monastery {
    id: ID!
    name: String!
    description: String
    coords: [Float!]!
    thumbnail: String
    panorama: String
  }

  type ArchiveItem {
    id: ID!
    title: String
    description: String
    filePath: String
    translations: JSON
  }

  scalar JSON

  type Event {
    id: ID!
    title: String!
    date: String
    description: String
  }

  type Booking {
    id: ID!
    monasteryId: ID!
    userName: String!
    fromDate: String
    toDate: String
  }

  type Query {
    monasteries: [Monastery!]!
    monastery(id: ID!): Monastery
    events: [Event!]!
  }

  type Mutation {
    bookVisit(monasteryId: ID!, userName: String!, fromDate: String, toDate: String): Booking
  }
`;

export default typeDefs;
