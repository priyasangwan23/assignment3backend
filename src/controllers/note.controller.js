import Note from "../models/note.model.js";
import mongoose from "mongoose";

// Helper to catch async errors
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch((err) => {
    res.status(500).json({ success: false, message: err.message, data: null });
  });
};

// ─── CRUD ───────────────────────────────────────────────────────────────────

// 1. POST /api/notes — Create a note
export const createNote = asyncHandler(async (req, res) => {
  const { title, content, category, isPinned } = req.body;

  if (!title || !content) {
    return res.status(400).json({
      success: false,
      message: "Title and content are required",
      data: null,
    });
  }

  const note = await Note.create({ title, content, category, isPinned });
  res.status(201).json({
    success: true,
    message: "Note created successfully",
    data: note,
  });
});

// 2. POST /api/notes/bulk — Create multiple notes
export const createBulkNotes = asyncHandler(async (req, res) => {
  const { notes } = req.body;

  if (!notes || !Array.isArray(notes) || notes.length === 0) {
    return res.status(400).json({
      success: false,
      message: "notes array is required and cannot be empty",
      data: null,
    });
  }

  const createdNotes = await Note.insertMany(notes);
  res.status(201).json({
    success: true,
    message: `${createdNotes.length} notes created successfully`,
    data: createdNotes,
  });
});

// 3. GET /api/notes — Get all notes
export const getAllNotes = asyncHandler(async (req, res) => {
  const notes = await Note.find();
  res.status(200).json({
    success: true,
    message: "Notes fetched successfully",
    count: notes.length,
    data: notes,
  });
});

// 4. GET /api/notes/:id — Get note by ID
export const getNoteById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid note ID",
      data: null,
    });
  }

  const note = await Note.findById(id);
  if (!note) {
    return res.status(404).json({
      success: false,
      message: "Note not found",
      data: null,
    });
  }

  res.status(200).json({
    success: true,
    message: "Note fetched successfully",
    data: note,
  });
});

// 5. PUT /api/notes/:id — Full replace
export const replaceNote = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid note ID",
      data: null,
    });
  }

  const replacedNote = await Note.findByIdAndUpdate(id, req.body, {
    new: true,
    overwrite: true,
    runValidators: true,
  });

  if (!replacedNote) {
    return res.status(404).json({
      success: false,
      message: "Note not found",
      data: null,
    });
  }

  res.status(200).json({
    success: true,
    message: "Note replaced successfully",
    data: replacedNote,
  });
});

// 6. PATCH /api/notes/:id — Partial update
export const updateNote = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid note ID",
      data: null,
    });
  }

  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      success: false,
      message: "No fields provided to update",
      data: null,
    });
  }

  const updatedNote = await Note.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!updatedNote) {
    return res.status(404).json({
      success: false,
      message: "Note not found",
      data: null,
    });
  }

  res.status(200).json({
    success: true,
    message: "Note updated successfully",
    data: updatedNote,
  });
});

// 7. DELETE /api/notes/:id — Delete single
export const deleteNote = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid note ID",
      data: null,
    });
  }

  const deletedNote = await Note.findByIdAndDelete(id);
  if (!deletedNote) {
    return res.status(404).json({
      success: false,
      message: "Note not found",
      data: null,
    });
  }

  res.status(200).json({
    success: true,
    message: "Note deleted successfully",
    data: null,
  });
});

// 8. DELETE /api/notes/bulk — Delete multiple
export const deleteBulkNotes = asyncHandler(async (req, res) => {
  const { ids } = req.body;

  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({
      success: false,
      message: "ids array is required and cannot be empty",
      data: null,
    });
  }

  await Note.deleteMany({ _id: { $in: ids } });

  res.status(200).json({
    success: true,
    message: `${ids.length} notes deleted successfully`,
    data: null,
  });
});

// ─── SEARCH ─────────────────────────────────────────────────────────────────

// 9. GET /api/notes/search — Search title only
export const searchByTitle = asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({
      success: false,
      message: "Search query 'q' is required",
      data: null,
    });
  }

  const notes = await Note.find({ title: { $regex: q, $options: "i" } });
  res.status(200).json({
    success: true,
    message: `Search results for: ${q}`,
    count: notes.length,
    data: notes,
  });
});

// 10. GET /api/notes/search/content — Search content only
export const searchByContent = asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({
      success: false,
      message: "Search query 'q' is required",
      data: null,
    });
  }

  const notes = await Note.find({ content: { $regex: q, $options: "i" } });
  res.status(200).json({
    success: true,
    message: `Content search results for: ${q}`,
    count: notes.length,
    data: notes,
  });
});

// 11. GET /api/notes/search/all — Search title AND content
export const searchAll = asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({
      success: false,
      message: "Search query 'q' is required",
      data: null,
    });
  }

  const notes = await Note.find({
    $or: [
      { title:   { $regex: q, $options: "i" } },
      { content: { $regex: q, $options: "i" } },
    ],
  });

  res.status(200).json({
    success: true,
    message: `Search results for: ${q}`,
    count: notes.length,
    data: notes,
  });
});

// ─── TWO CONCEPTS COMBINED ───────────────────────────────────────────────────

// 12. GET /api/notes/filter-sort — Filter + Sort
export const filterAndSort = asyncHandler(async (req, res) => {
  const { category, isPinned, sortBy, order } = req.query;

  const filter = {};
  if (category)                 filter.category = category;
  if (isPinned !== undefined)   filter.isPinned  = isPinned === "true";

  const allowedFields = ["title", "createdAt", "updatedAt", "category"];
  const sortField = allowedFields.includes(sortBy) ? sortBy : "createdAt";
  const sortOrder = order === "asc" ? 1 : -1;

  const notes = await Note.find(filter).sort({ [sortField]: sortOrder });
  res.status(200).json({
    success: true,
    message: "Notes fetched successfully",
    count: notes.length,
    data: notes,
  });
});

// 13. GET /api/notes/filter-paginate — Filter + Paginate
export const filterAndPaginate = asyncHandler(async (req, res) => {
  const { category, isPinned, page, limit } = req.query;

  const filter = {};
  if (category)                 filter.category = category;
  if (isPinned !== undefined)   filter.isPinned  = isPinned === "true";

  const pageNum  = parseInt(page)  || 1;
  const limitNum = parseInt(limit) || 10;
  const skip     = (pageNum - 1) * limitNum;

  const total      = await Note.countDocuments(filter);
  const totalPages = Math.ceil(total / limitNum);
  const notes      = await Note.find(filter).skip(skip).limit(limitNum);

  res.status(200).json({
    success: true,
    message: "Notes fetched successfully",
    data: notes,
    pagination: {
      total,
      page:        pageNum,
      limit:       limitNum,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  });
});

// 14. GET /api/notes/sort-paginate — Sort + Paginate
export const sortAndPaginate = asyncHandler(async (req, res) => {
  const { sortBy, order, page, limit } = req.query;

  const allowedFields = ["title", "createdAt", "updatedAt", "category"];
  const sortField = allowedFields.includes(sortBy) ? sortBy : "createdAt";
  const sortOrder = order === "asc" ? 1 : -1;

  const pageNum  = parseInt(page)  || 1;
  const limitNum = parseInt(limit) || 10;
  const skip     = (pageNum - 1) * limitNum;

  const total      = await Note.countDocuments();
  const totalPages = Math.ceil(total / limitNum);
  const notes      = await Note.find().sort({ [sortField]: sortOrder }).skip(skip).limit(limitNum);

  res.status(200).json({
    success: true,
    message: "Notes fetched successfully",
    data: notes,
    pagination: {
      total,
      page:        pageNum,
      limit:       limitNum,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  });
});

// 15. GET /api/notes/search-filter — Search + Filter
export const searchAndFilter = asyncHandler(async (req, res) => {
  const { q, category, isPinned } = req.query;

  if (!q) {
    return res.status(400).json({
      success: false,
      message: "Search query 'q' is required",
      data: null,
    });
  }

  const filter = {
    $or: [
      { title:   { $regex: q, $options: "i" } },
      { content: { $regex: q, $options: "i" } },
    ],
  };
  if (category)                 filter.category = category;
  if (isPinned !== undefined)   filter.isPinned  = isPinned === "true";

  const notes = await Note.find(filter);
  res.status(200).json({
    success: true,
    message: `Search results for: ${q}`,
    count: notes.length,
    data: notes,
  });
});

// ─── THREE CONCEPTS COMBINED ─────────────────────────────────────────────────

// 16. GET /api/notes/search-sort-paginate — Search + Sort + Paginate
export const searchSortPaginate = asyncHandler(async (req, res) => {
  const { q, sortBy, order, page, limit } = req.query;

  if (!q) {
    return res.status(400).json({
      success: false,
      message: "Search query 'q' is required",
      data: null,
    });
  }

  const filter = {
    $or: [
      { title:   { $regex: q, $options: "i" } },
      { content: { $regex: q, $options: "i" } },
    ],
  };

  const allowedFields = ["title", "createdAt", "updatedAt", "category"];
  const sortField = allowedFields.includes(sortBy) ? sortBy : "createdAt";
  const sortOrder = order === "asc" ? 1 : -1;

  const pageNum  = parseInt(page)  || 1;
  const limitNum = parseInt(limit) || 10;
  const skip     = (pageNum - 1) * limitNum;

  const total      = await Note.countDocuments(filter);
  const totalPages = Math.ceil(total / limitNum);
  const notes      = await Note.find(filter).sort({ [sortField]: sortOrder }).skip(skip).limit(limitNum);

  res.status(200).json({
    success: true,
    message: `Search results for: ${q}`,
    data: notes,
    pagination: {
      total,
      page:        pageNum,
      limit:       limitNum,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  });
});

// 17. GET /api/notes/filter-sort-paginate — Filter + Sort + Paginate
export const filterSortPaginate = asyncHandler(async (req, res) => {
  const { category, isPinned, sortBy, order, page, limit } = req.query;

  const filter = {};
  if (category)                 filter.category = category;
  if (isPinned !== undefined)   filter.isPinned  = isPinned === "true";

  const allowedFields = ["title", "createdAt", "updatedAt", "category"];
  const sortField = allowedFields.includes(sortBy) ? sortBy : "createdAt";
  const sortOrder = order === "asc" ? 1 : -1;

  const pageNum  = parseInt(page)  || 1;
  const limitNum = parseInt(limit) || 10;
  const skip     = (pageNum - 1) * limitNum;

  const total      = await Note.countDocuments(filter);
  const totalPages = Math.ceil(total / limitNum);
  const notes      = await Note.find(filter).sort({ [sortField]: sortOrder }).skip(skip).limit(limitNum);

  res.status(200).json({
    success: true,
    message: "Notes fetched successfully",
    data: notes,
    pagination: {
      total,
      page:        pageNum,
      limit:       limitNum,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  });
});

// ─── MASTER ENDPOINT ─────────────────────────────────────────────────────────

// 18. GET /api/notes/query — Everything at once
export const masterQuery = asyncHandler(async (req, res) => {
  const { q, category, isPinned, sortBy, order, page, limit } = req.query;

  // Step 1 — Build filter
  const filter = {};
  if (q) {
    filter.$or = [
      { title:   { $regex: q, $options: "i" } },
      { content: { $regex: q, $options: "i" } },
    ];
  }
  if (category)                filter.category = category;
  if (isPinned !== undefined)  filter.isPinned  = isPinned === "true";

  // Step 2 — Sorting
  const allowedSortFields = ["title", "createdAt", "updatedAt", "category"];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
  const sortOrder = order === "asc" ? 1 : -1;

  // Step 3 — Pagination
  const pageNum  = parseInt(page)  || 1;
  const limitNum = parseInt(limit) || 10;
  const skip     = (pageNum - 1) * limitNum;

  // Step 4 — Execute
  const total      = await Note.countDocuments(filter);
  const totalPages = Math.ceil(total / limitNum);
  const notes      = await Note.find(filter)
    .sort({ [sortField]: sortOrder })
    .skip(skip)
    .limit(limitNum);

  res.status(200).json({
    success: true,
    message: "Notes fetched successfully",
    data: notes,
    pagination: {
      total,
      page:        pageNum,
      limit:       limitNum,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    },
  });
});
