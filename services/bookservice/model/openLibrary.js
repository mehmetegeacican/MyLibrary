const axios = require("axios");

const OPEN_LIBRARY_BASE_URL = "https://openlibrary.org";
const SEARCH_RESULT_LIMIT = 50;
const REQUEST_TIMEOUT_MS = 8000;

const openLibraryRequest = async (url) => {
    try {
        const response = await axios.get(url.toString(), {
            timeout: REQUEST_TIMEOUT_MS,
            headers: { Accept: "application/json" }
        });
        return response.data;
    } catch (error) {
        const statusCode = error.response?.status === 404 ? 404 : 502;
        const message = statusCode === 404
            ? "The requested Open Library record was not found"
            : "Open Library is currently unavailable";
        const requestError = new Error(message);
        requestError.statusCode = statusCode;
        throw requestError;
    }
};

/**
 * Search Open Library by title or author and return only fields the client needs.
 */
const searchOpenLibraryBooks = async (query, searchBy = "title") => {
    const searchUrl = new URL(`${OPEN_LIBRARY_BASE_URL}/search.json`);
    searchUrl.searchParams.set(searchBy, query);
    searchUrl.searchParams.set("limit", String(SEARCH_RESULT_LIMIT));
    searchUrl.searchParams.set(
        "fields",
        "key,title,subtitle,author_name,first_publish_year,cover_i,edition_count"
    );

    const data = await openLibraryRequest(searchUrl);
    const documents = Array.isArray(data.docs) ? data.docs : [];

    return documents.map((book) => ({
        key: book.key,
        title: book.title,
        subtitle: typeof book.subtitle === "string" ? book.subtitle : "",
        author_name: Array.isArray(book.author_name) ? book.author_name : [],
        first_publish_year: book.first_publish_year,
        cover_i: book.cover_i,
        coverUrl: Number.isInteger(book.cover_i)
            ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
            : undefined,
        edition_count: book.edition_count
    })).filter((book) => typeof book.key === "string" && typeof book.title === "string");
};

/**
 * Get the first available edition language code for a work. Open Library stores
 * edition languages as references such as /languages/eng, not on the work record.
 */
const getWorkLanguage = async (workKey) => {
    const editionsUrl = new URL(`${OPEN_LIBRARY_BASE_URL}${workKey}/editions.json`);
    editionsUrl.searchParams.set("limit", "10");
    const editions = await openLibraryRequest(editionsUrl);
    const editionDocs = Array.isArray(editions.entries) ? editions.entries : [];

    for (const edition of editionDocs) {
        const languageKey = edition.languages?.find((language) => typeof language?.key === "string")?.key;
        const languageCode = languageKey?.split("/").pop();
        if (languageCode) return languageCode.toLowerCase();
    }
    return "";
};

/**
 * Retrieve one Open Library work record by its canonical work key, plus a language
 * code from its editions where available (e.g. "eng" or "tur").
 */
const getOpenLibraryWork = async (workKey) => {
    if (typeof workKey !== "string" || !/^\/works\/OL\d+W$/.test(workKey)) {
        const validationError = new Error("A valid Open Library work key is required");
        validationError.statusCode = 400;
        throw validationError;
    }

    const work = await openLibraryRequest(`${OPEN_LIBRARY_BASE_URL}${workKey}.json`);
    const description = typeof work.description === "string"
        ? work.description
        : work.description?.value;
    const coverId = Array.isArray(work.covers)
        ? work.covers.find((id) => Number.isInteger(id) && id > 0)
        : undefined;
    let language = "";
    try {
        language = await getWorkLanguage(workKey);
    } catch (error) {
        // A missing/unavailable editions endpoint should not prevent work details from loading.
        if (error.statusCode !== 404) {
            console.warn("Could not retrieve Open Library edition language:", error.message);
        }
    }

    return {
        key: work.key,
        title: work.title,
        description: typeof description === "string" ? description : "",
        subjects: Array.isArray(work.subjects) ? work.subjects.slice(0, 20) : [],
        coverUrl: coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : undefined,
        language
    };
};

module.exports = {
    searchOpenLibraryBooks,
    getOpenLibraryWork
};
