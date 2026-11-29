const OPEN_LIBRARY_BASE_URL = "https://openlibrary.org";
const SEARCH_RESULT_LIMIT = 20;
const REQUEST_TIMEOUT_MS = 8000;

const openLibraryRequest = async (url) => {
    let response;
    try {
        response = await fetch(url, {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
        });
    } catch (error) {
        const requestError = new Error("Open Library is currently unavailable");
        requestError.statusCode = 502;
        throw requestError;
    }

    if (!response.ok) {
        const requestError = new Error(
            response.status === 404 ? "The requested Open Library record was not found" : "Open Library request failed"
        );
        requestError.statusCode = response.status === 404 ? 404 : 502;
        throw requestError;
    }

    try {
        return await response.json();
    } catch (error) {
        const parseError = new Error("Open Library returned an invalid response");
        parseError.statusCode = 502;
        throw parseError;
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
        "key,title,author_name,first_publish_year,cover_i,edition_count"
    );

    const data = await openLibraryRequest(searchUrl);
    const documents = Array.isArray(data.docs) ? data.docs : [];

    return documents.map((book) => ({
        key: book.key,
        title: book.title,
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
 * Retrieve one Open Library work record by its canonical work key.
 * Restrict the key format and construct the URL here to prevent arbitrary outbound requests.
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

    return {
        key: work.key,
        title: work.title,
        description: typeof description === "string" ? description : "",
        subjects: Array.isArray(work.subjects) ? work.subjects.slice(0, 20) : [],
        coverUrl: coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : undefined
    };
};

module.exports = {
    searchOpenLibraryBooks,
    getOpenLibraryWork
};
