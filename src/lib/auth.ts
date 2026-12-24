import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI!);
const db = client.db("green-Basket");

export const auth = betterAuth({
  appName: "GreenBasket",

  baseURL: process.env.NEXT_PUBLIC_FRONTEND_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  database: mongodbAdapter(db, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    minPasswordLength: 6,
  },

  user: {
    additionalFields: {
      role: {
        type: ["customer", "manager", "admin"],
        required: false,
        defaultValue: "customer",
        input: false,
      },

      requestedRole: {
        type: ["customer", "manager"],
        defaultValue: "customer",
        required: false,
        input: true,
      },

      status: {
        type: ["active", "inactive"],
        required: false,
        defaultValue: "active",
        input: false,
      },

      activationRequestStatus: {
        type: ["pending", "approved", "rejected"],
        required: false,
        input: false,
      },

      activationRequestedAt: {
        type: "date",
        required: false,
        input: false,
      },
    },
  },
  plugins: [jwt()],
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      prompt: "select_account",
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          return {
            data: {
              ...user,
              role: user.requestedRole === "manager" ? "manager" : "customer",
            },
          };
        },
      },
    },
  },
});
