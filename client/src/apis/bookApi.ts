import axios from "axios";
import { API_GATEWAY_URL } from "./apiBase";

/**
 * Fetches the Books from the Db
 */
export const fetchAllBooks = async (userId: number, token: string) => {
    try {
        const config = {
            headers: { 'Authorization': 'Bearer ' + token }
        };

        const res = await axios.get(API_GATEWAY_URL + `/api/v1/books/all/${userId}`, config);
        return res.data;
    }
    catch {
        return [];
    }
}

export interface OpenLibrarySearchResult {
    key: string;
    title: string;
    subtitle?: string;
    author_name?: string[];
    first_publish_year?: number;
    cover_i?: number;
    coverUrl?: string;
    edition_count?: number;
}

export interface OpenLibraryWork {
    key: string;
    title: string;
    description: string;
    subjects: string[];
    coverUrl?: string;
    language: string;
}

/**
 * Search Open Library through the authenticated book-service API.
 */
export const searchOpenLibraryBooks = async (
    query: string,
    searchBy: "title" | "author",
    token: string
): Promise<OpenLibrarySearchResult[]> => {
    const response = await axios.get(`${API_GATEWAY_URL}/api/v1/books/open-library/search`, {
        params: { query, searchBy },
        headers: { Authorization: `Bearer ${token}` }
    });

    const data = response.data;
    return Array.isArray(data) ? data : (data.results ?? data.docs ?? []);
};

/** Fetch full work metadata for the selected Open Library search result. */
export const getOpenLibraryWork = async (key: string, token: string): Promise<OpenLibraryWork> => {
    const response = await axios.get(`${API_GATEWAY_URL}/api/v1/books/open-library/work`, {
        params: { key },
        headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
};

/**
 * Posts a New Book
 * @param requestBody
 * @returns
 */
export const postNewBook = async (requestBody: object, token: string) => {
    try {
        const config = {
            headers: { 'Authorization': 'Bearer ' + token }
        };
        const res = await axios.post(API_GATEWAY_URL + '/api/v1/books', requestBody, config);
        return res.data;
    }
    catch (e) {
        return e;

    }
}

/**
 * The API Function to delete books
 * @param id the Id
 * @returns
 */
export const deleteABook = async (id: string, token: string) => {
    try {
        const config = {
            headers: { 'Authorization': 'Bearer ' + token }
        };
        const res = await axios.delete(API_GATEWAY_URL + `/api/v1/books/${id}`, config);
        return res.data;
    }
    catch (e) {
        return e;
    }
}

/**
 * The API Function to update books
 * @param id The Id parameter
 * @param requestBody the request body
 * @returns the message or the error message
 */
export const updateABook = async (id: string, requestBody: object, token: string) => {
    try {
        const config = {
            headers: { 'Authorization': 'Bearer ' + token }
        };
        const res = await axios.put(API_GATEWAY_URL + `/api/v1/books/${id}`, requestBody, config);
        return res.data;
    }
    catch (e) {
        return e;
    }
}
