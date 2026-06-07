import express from "express";
import {
  createNote,
  createBulkNotes,
  getAllNotes,
  getNoteById,
  replaceNote,
  updateNote,
  deleteNote,
  deleteBulkNotes,
  searchByTitle,
  searchByContent,
  searchAll,
  filterAndSort,
  filterAndPaginate,
  sortAndPaginate,
  searchAndFilter,
  searchSortPaginate,
  filterSortPaginate,
  masterQuery,
} from "../controllers/note.controller.js";

const router = express.Router();

// CRUD — bulk routes FIRST (before /:id)
router.post("/bulk",   createBulkNotes);
router.delete("/bulk", deleteBulkNotes);

// Search routes
router.get("/search/content",       searchByContent);
router.get("/search/all",           searchAll);
router.get("/search",               searchByTitle);

// Combination routes
router.get("/filter-sort",          filterAndSort);
router.get("/filter-paginate",      filterAndPaginate);
router.get("/sort-paginate",        sortAndPaginate);
router.get("/search-filter",        searchAndFilter);
router.get("/search-sort-paginate", searchSortPaginate);
router.get("/filter-sort-paginate", filterSortPaginate);
router.get("/query",                masterQuery);

// CRUD — single-item routes LAST
router.post("/",        createNote);
router.get("/",         getAllNotes);
router.get("/:id",      getNoteById);
router.put("/:id",      replaceNote);
router.patch("/:id",    updateNote);
router.delete("/:id",   deleteNote);

export default router;
