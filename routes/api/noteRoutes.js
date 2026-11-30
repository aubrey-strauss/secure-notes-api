const router = require("express").Router();
const { Note } = require("../../models");
const { authMiddleware } = require("../../utils/auth");

// Apply authMiddleware to all routes in this file
router.use(authMiddleware);

// GET /api/notes - Get all notes for the logged-in user
// THIS IS THE ROUTE THAT CURRENTLY HAS THE FLAW
router.get("/", async (req, res) => {
  // This currently finds all notes in the database.
  // It should only find notes owned by the logged in user.
  try {
    const notes = await Note.find({ user: req.user._id }); // only notes this user owns    res.json(notes);
  } catch (err) {
    res.status(500).json(err);
  }
});

// POST /api/notes - Create a new note
router.post("/", async (req, res) => {
  try {
    const note = await Note.create({
      ...req.body,
      user: req.user._id, // owner comes from the login token, not the request
    });
    res.status(201).json(note);
  } catch (err) {
    res.status(400).json(err);
  }
});

// PUT /api/notes/:id - Update a note
router.put("/:id", async (req, res) => {
  try {
    // This needs an authorization check
    const note = await Note.findById(req.params.id); //looks at the note without changing it. The old code updated first and asked questions later,

    if (!note) {
      return res.status(404).json({ message: "No note found with this id!" });
    }
    // stop anyone who isn't the owner
    if (note.user.toString() !== req.user._id) {
      // ownership check
      return res
        .status(403)
        .json({ message: "User is not authorized to update this note." });
    }
    const updatedNote = await Note.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updatedNote);
  } catch (err) {
    console.log(err); // print the real error in the Terminal
    res.status(500).json(err);
  }
});

// DELETE /api/notes/:id - Delete a note (owner only)
router.delete("/:id", async (req, res) => {
  try {
    // find note first to check who owns it
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ message: "No note found with this id!" });
    }

    // stop anyone who isn't the owner
    if (note.user.toString() !== req.user._id) {
      return res
        .status(403)
        .json({ message: "User is not authorized to delete this note." });
    }

    await Note.findByIdAndDelete(req.params.id);
    res.json({ message: "Note deleted!" });
  } catch (err) {
    console.log(err); // print the real error in the terminal
    res.status(500).json(err);
  }
});
module.exports = router;
