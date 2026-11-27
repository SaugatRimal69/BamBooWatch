import Message from "../models/Message.js";

export const createMessage = async (req, res, next) => {
  try {
    const { name, email, message } = req.body;
    await Message.create({ name, email, message });
    res.status(201).json({ message: "Thanks! We have received your message." });
  } catch (err) {
    next(err);
  }
};
