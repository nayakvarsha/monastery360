import { monasteries as sampleMonasteries, events as sampleEvents } from "./sampleData.js";
import { v4 as uuidv4 } from "uuid";

const resolvers = {
  JSON: {
    __serialize(value) { return value; },
    __parseValue(value) { return value; },
    __parseLiteral(ast) { return null; },
  },
  Query: {
    monasteries: async () => {
      // In a fuller app, query Mongo/Postgres here.
      return sampleMonasteries;
    },
    monastery: async (_, { id }) => {
      return sampleMonasteries.find(m => m.id === id);
    },
    events: async () => sampleEvents,
  },
  Mutation: {
    bookVisit: async (_, { monasteryId, userName, fromDate, toDate }) => {
      // Implement persistence / email / payments here.
      return {
        id: uuidv4(),
        monasteryId,
        userName,
        fromDate: fromDate || null,
        toDate: toDate || null,
      };
    },
  }
};

export default resolvers;
