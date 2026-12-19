import { User } from "../models/User.js";
import { CognitiveProfile } from "../models/CognitiveProfile.js";

export const getGuestUser = async () => {
  let user = await User.findOne({ email: "guest@cognisphere.local" });
  if (!user) {
    user = await User.create({
      name: "Guest Student",
      email: "guest@cognisphere.local",
      passwordHash: await User.hashPassword("guest-cognisphere"),
      profile: { course: "MCA", semester: "Demo" }
    });
    await CognitiveProfile.create({ userId: user._id });
  }
  return user;
};
