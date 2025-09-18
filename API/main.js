const express = require("express");
const { ApolloServer, gql } = require("apollo-server-express");
require("dotenv").config({ path: "api.env" });

const {
  connect2db,
  getUsersFromDB,
  insertDBUser,
  deleteUser,
  updateUser,
  loginUser,
  getDropdownData: getUserDropdownData,
  getUserById, //  Required to resolve User fields
} = require('./user.js');

const {
  
  getBookingsFromDB,
  insertDBBooking,
  updateBooking,
  deleteBooking,
  getDropdownData: getBookingDropdownData,
  getTimesFromDB,
} = require('./BookingDB.js');

const {
  getEndDestinationsFromDB,
  insertEndDestination,
  updateEndDestination,
  deleteEndDestination,
  getEndDestinationDropdownData,
  getDestinationById,
} = require('./EndDestination.js');
/*
const {
  getVehiclePricesFromDB,
  insertVehiclePrice,
  updateVehiclePrice,
  deleteVehiclePrice,
  getVehicleTypeDropdownList,
} = require('./HourPricePerVehicle.js');
*/
 const {
   getVehiclePricesFromDB,
   insertVehiclePrice,
   updateVehiclePrice,
   deleteVehiclePrice,
   getVehicleTypeDropdown,     // <- use the real name
   getVehiclePriceById,
 } = require('./HourPricePerVehicle.js');
const typeDefs = gql`
  type User {
    _id: ID!
    UserName: String!
    UserType: String!
    UserEmail: String!
    UserPhoneNumber: String!
    Password: String
    Address: String
  }

  input UserInputs {
    UserName: String!
    UserType: String!
    UserEmail: String!
    UserPhoneNumber: String!
    Password: String
    Address: String
  }

  type EndDestination {
    _id: ID!
    Place: String!
    Price: Float!
  }

  input EndDestinationInput {
    Place: String!
    Price: Float!
  }

  type LoginResponse {
    message: String
    token: String
    user: User
  }

  type Booking {
    id: ID!
    Date: String!
    Requestor: User!
    EndDestinationID: String!
    EndDestination: EndDestination 
    Description: String
    StartTime: String
    EndTime: String
    WholeDay: Boolean!
    VehicleType: String!
    AssignUser: User!
    Approver: String
    ApproveDate: String
    Status: String!
    Price: Float!
  }

  input BookingInputs {
    Date: String!
    Requestor: String!        # Use ID when sending input
    EndDestinationID: String!
    Description: String
    StartTime: String
    EndTime: String
    WholeDay: Boolean!
    VehicleType: String!
    AssignUser: String        #  Use ID when sending input
    Approver: String
    Status: String
    Price: Float
  }

  type VehiclePrice {
    _id: ID!
    VehicleType: String!
    Price: Float!
  }

  input VehiclePriceInput {
    VehicleType: String!
    Price: Float!
  }

  type DeleteResponse {
    success: Boolean!
    message: String!
  }

  type UserDropdownOptions {
    UserTypes: [String!]!
  }

  type BookingDropdownOptions {
    VehicleTypes: [String!]!
    Statuses: [String!]!
  }

  type Time {
    id: Int!
    timeDetails: String!
  }

  type Query {
    about: String!

    UserList(search: String, userType: String, limit: Int, offset: Int): [User!]!
    UserDropdownData: UserDropdownOptions!
    users(userType: String, limit: Int, offset: Int): [User!]!

    BookingList(date: String, employee: String, status: String, requestorId: String, limit: Int, offset: Int): [Booking!]!
    BookingDropdownData: BookingDropdownOptions!
    times: [Time!]!

    EndDestinationList(search: String, place: String, limit: Int, offset: Int): [EndDestination!]!
    EndDestinationDropdownData: [String!]!
    endDestinations: [EndDestination!]!

    VehiclePriceList: [VehiclePrice!]!
    VehicleTypeDropdown: [String!]!
    
    EndDestination(id: ID!): EndDestination
    VehiclePrice(id: ID!): VehiclePrice
  }

  type Mutation {
    setAboutMessage(message: String!): String

    UserAdd(user: UserInputs!): User!
    UserDelete(id: ID!): DeleteResponse!
    UserUpdate(id: ID!, user: UserInputs!): User!
    Login(emailOrPhone: String!, password: String!): LoginResponse

    BookingAdd(booking: BookingInputs!): Booking!
    BookingUpdate(id: ID!, booking: BookingInputs!): Booking!
    BookingDelete(id: ID!): DeleteResponse!

    EndDestinationAdd(destination: EndDestinationInput!): EndDestination!
    EndDestinationUpdate(id: ID!, destination: EndDestinationInput!): EndDestination!
    EndDestinationDelete(id: ID!): DeleteResponse!

    VehiclePriceAdd(data: VehiclePriceInput!): VehiclePrice!
    VehiclePriceUpdate(id: ID!, data: VehiclePriceInput!): VehiclePrice!
    VehiclePriceDelete(id: ID!): DeleteResponse!

    
  }
`;

let aboutMsg = 'This is the about message.';

const resolvers = {
  Query: {
    about: () => aboutMsg,
    UserList: (_, args) => getUsersFromDB(args),
    UserDropdownData: () => getUserDropdownData(),
    users: (_, args) => getUsersFromDB(args),

    BookingList: (_, args) => getBookingsFromDB(args),
    BookingDropdownData: () => getBookingDropdownData(),
    times: () => getTimesFromDB(),

    EndDestinationList: (_, args) => getEndDestinationsFromDB(args),
    EndDestinationDropdownData: () => getEndDestinationDropdownData(),
    endDestinations: () => getEndDestinationsFromDB(),

    VehiclePriceList: () => getVehiclePricesFromDB(),
    VehicleTypeDropdown: () => getVehicleTypeDropdown(),

    EndDestination: (_,{ id }) => getDestinationById(id),
   VehiclePrice:   (_,{ id }) => getVehiclePriceById(id),
  },
  Mutation: {
    setAboutMessage: (_, { message }) => {
      aboutMsg = message;
      return aboutMsg;
    },
    UserAdd: async (_, { user }) => insertDBUser(user),
    UserDelete: async (_, { id }) => deleteUser(id),
    UserUpdate: async (_, { id, user }) => updateUser(id, user),
    Login: async (_, { emailOrPhone, password }) => loginUser({ emailOrPhone, password }),

    BookingAdd: async (_, { booking }) => insertDBBooking(booking),
    BookingUpdate: async (_, { id, booking }) => updateBooking(id, booking),
    BookingDelete: async (_, { id }) => deleteBooking(id),

    EndDestinationAdd: async (_, { destination }) => insertEndDestination(destination),
    EndDestinationUpdate: async (_, { id, destination }) => updateEndDestination(id, destination),
    EndDestinationDelete: async (_, { id }) => deleteEndDestination(id),

    VehiclePriceAdd: async (_, { data }) => insertVehiclePrice(data),
    VehiclePriceUpdate: async (_, { id, data }) => updateVehiclePrice(id, data),
    VehiclePriceDelete: async (_, { id }) => deleteVehiclePrice(id),
  },

  // Custom resolvers for nested User fields
    Booking: {
    id: (booking) => booking._id.toString(),  // maps MongoDB _id to id
      Requestor: async (booking) => {
        if (!booking.Requestor) return null;
        return await getUserById(booking.Requestor);
      },
      AssignUser: async (booking) => {
        if (!booking.AssignUser) return null;
        return await getUserById(booking.AssignUser);
      },
      EndDestination: async (booking) => getDestinationById(booking.EndDestinationID),
    },
};

(async function startServer() {
  const app = express();

  const jwt = require('jsonwebtoken');
  const JWT_SECRET = process.env.JWT_SECRET || 'YourJWTSecret';

  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: ({ req }) => {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.split(' ')[1];

      if (token) {
        try {
          const user = jwt.verify(token, JWT_SECRET);
          return { user };
        } catch (err) {
          console.error("Invalid token:", err.message);
        }
      }

      return {};
    }
  });

  await server.start();

  const enableCORS = (process.env.ENABLE_CORS || 'true') === 'true';
  server.applyMiddleware({ app, path: '/graphql', cors: enableCORS });

  await connect2db();

  const port = process.env.API_PORT || 4000;
  app.listen({ port }, () => {
    console.log(`  GraphQL server ready at http://localhost:${port}/graphql`);
  });
})();
