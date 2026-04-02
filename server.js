const fastify = require("fastify")({ logger: true });
const redis = require("redis");
const mongoose = require("mongoose");
const { X } = require("lucide-react");

// Redis
const client = redis.createClient({
  url: "redis://localhost:6379"
});

// MongoDB connect
mongoose.connect("mongodb://127.0.0.1:27017/test")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error(err));

// Schema
const userSchema = new mongoose.Schema({
  name: String
});

const User = mongoose.model("User", userSchema);

// Start server properly
const start = async () => {
  try {
    await client.connect();

    fastify.get("/users", async (request, reply) => {

      try {
        const cache = await client.get("users");

        if (cache) {
          console.log("🔥 From Redis Cache");
          return JSON.parse(cache);
        }

        console.log("💾 From MongoDB");

        const users = await User.find();

        await client.setEx("users", 60, JSON.stringify(users));

        return users;

      } catch (err) {
        console.error(err);
        return { error: "Something went wrong" };
      }

    });

    await fastify.listen({ port: 3000 });
    console.log("Server running");

  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

start();