import mongoose from "mongoose";

const sportSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 30,
    unique: true,
  },
  players: {
    type: Number,
    required: true,
    min: 1,
    max: 50,
  },
  active: {
    type: Boolean,
    default: true,
  },
});

const Sport = mongoose.model("Sport", sportSchema);

export default Sport;
