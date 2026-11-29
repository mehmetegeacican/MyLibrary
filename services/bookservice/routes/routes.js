const express = require("express");
const {
    getAllBooks,
    getABookById,
    addNewBook,
    deleteABook,
    updateABook
} = require('../controllers/bookController');
const {
    searchOpenLibraryBooks,
    getOpenLibraryWork
} = require('../controllers/openLibraryController');
const {
    bookDataIDValidate,
    bookBodyValidate
} = require('../validators/book.validation');
const reqAuth = require('../middleware/reqAuth');

const router = express.Router();

// All book and Open Library proxy endpoints require authentication.
router.use(reqAuth);

// Open Library endpoints are declared before /:id so their paths are not treated as book IDs.
router.get("/open-library/search", searchOpenLibraryBooks);
router.get("/open-library/work", getOpenLibraryWork);

// Book endpoints
router.get("/all/:id", getAllBooks);
router.get("/:id", bookDataIDValidate(), getABookById);
router.post("/", bookBodyValidate(), addNewBook);
router.delete("/:id", bookDataIDValidate(), deleteABook);
router.put("/:id", bookDataIDValidate(), bookBodyValidate(), updateABook);

module.exports = router;
