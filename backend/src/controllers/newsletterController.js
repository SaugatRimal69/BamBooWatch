import Subscriber from "../models/Subscriber.js";

export const subscribe = async (req, res, next) => {
  try {
    // Upsert so repeat sign-ups don't error or reveal who is already subscribed
    await Subscriber.updateOne({ email: req.body.email }, { $setOnInsert: { email: req.body.email } }, { upsert: true });
    res.status(201).json({ message: "Thanks for subscribing!" });
  } catch (err) {
    next(err);
  }
};
