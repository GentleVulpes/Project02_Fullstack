import mongoose from "mongoose";

interface User {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password: string;
}

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
});

const usersModel = mongoose.model("users", userSchema);

class UserRepository {

  async create(user: Omit<User, '_id'>) {
    const data = await usersModel.create(user);
    return data;
  }

  async findById(id: User["_id"]) {
    return usersModel.findById(id);
  }

  async findByEmail(email: User["email"]) {
    return usersModel.findOne({ email: email });
  }
}

export default UserRepository;

