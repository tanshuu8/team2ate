const { io } = require("socket.io-client");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
require("dotenv").config();

async function test() {
  await mongoose.connect("mongodb+srv://team2ateUser:Team2ate%40123@cluster0.jfsnio7.mongodb.net/team2ate");
  const U = mongoose.model("User", new mongoose.Schema({}, { strict: false }));
  const anu = await U.findOne({ name: "anu" });
  const carry = await U.findOne({ name: "carry" });

  const anuToken = jwt.sign({ id: anu._id }, process.env.JWT_SECRET, { expiresIn: "30d" });
  const carryToken = jwt.sign({ id: carry._id }, process.env.JWT_SECRET, { expiresIn: "30d" });

  console.log("Anu ID:", anu._id.toString());
  console.log("Carry ID:", carry._id.toString());

  // Connect Carry (Receiver)
  const carrySocket = io("http://localhost:5000", {
    auth: { token: carryToken },
    transports: ["websocket"],
  });

  carrySocket.on("connect", () => console.log("Carry Connected:", carrySocket.id));
  carrySocket.on("receive_message", (msg) => {
    console.log("CARRY RECEIVED:", msg);
  });

  // Connect Anu (Sender)
  const anuSocket = io("http://localhost:5000", {
    auth: { token: anuToken },
    transports: ["websocket"],
  });

  anuSocket.on("connect", () => {
    console.log("Anu Connected:", anuSocket.id);
    setTimeout(() => {
      console.log("Anu sending message to carry...");
      anuSocket.emit("send_message", { receiverId: carry._id.toString(), text: "Test exactly real-time" }, (res) => {
        console.log("Anu Callback received:", res);
        setTimeout(() => process.exit(0), 1000);
      });
    }, 1000);
  });
}
test();
