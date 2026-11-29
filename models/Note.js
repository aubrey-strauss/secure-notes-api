const { Schema, model } = require("mongoose");

// model to be modified
const noteSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  content: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  // the user who owns this note
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

const Note = model("Note", noteSchema);

module.exports = Note;
