const {
    searchOpenLibraryBooks: searchBooks,
    getOpenLibraryWork: getWork
} = require("../model/openLibrary");

/** Search Open Library by title or author. */
const searchOpenLibraryBooks = async (req, res) => {
    const query = typeof req.query.query === "string" ? req.query.query.trim() : "";
    const searchBy = req.query.searchBy || "title";

    if (!query) {
        return res.status(400).json({ error: "Search query is required" });
    }
    if (query.length > 200) {
        return res.status(400).json({ error: "Search query must be 200 characters or fewer" });
    }
    if (!["title", "author"].includes(searchBy)) {
        return res.status(400).json({ error: "searchBy must be either title or author" });
    }

    try {
        const results = await searchBooks(query, searchBy);
        return res.status(200).json({ results });
    } catch (error) {
        console.error("Open Library search failed:", error.message);
        return res.status(error.statusCode || 502).json({
            error: error.message || "Unable to search Open Library"
        });
    }
};

/** Retrieve details for one Open Library work, including its description where available. */
const getOpenLibraryWork = async (req, res) => {
    const workKey = typeof req.query.key === "string" ? req.query.key : "";
    if (!workKey) {
        return res.status(400).json({ error: "Open Library work key is required" });
    }

    try {
        const work = await getWork(workKey);
        return res.status(200).json(work);
    } catch (error) {
        console.error("Open Library work lookup failed:", error.message);
        return res.status(error.statusCode || 502).json({
            error: error.message || "Unable to retrieve the Open Library work"
        });
    }
};

module.exports = {
    searchOpenLibraryBooks,
    getOpenLibraryWork
};
