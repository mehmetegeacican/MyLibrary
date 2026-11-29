import { Search } from "@mui/icons-material";
import {
    Alert,
    Box,
    Button,
    Card,
    CardActionArea,
    CardContent,
    CardMedia,
    CircularProgress,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    TextField,
    Typography
} from "@mui/material";
import { FormEvent, useState } from "react";
import { searchOpenLibraryBooks, OpenLibrarySearchResult } from "../../../../apis/bookApi";
import { useAuthContext } from "../../../../hooks/contextHooks";
import { useLibraryTheme } from "../../../../hooks/theme/useLibraryTheme";

const getCoverUrl = (book: OpenLibrarySearchResult) => {
    if (book.coverUrl) return book.coverUrl;
    return book.cover_i ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` : undefined;
};

/** Search Open Library and let the user select a result. */
export default function OpenLibraryBookSearch() {
    const { user } = useAuthContext();
    const { libTheme } = useLibraryTheme();
    const [query, setQuery] = useState("");
    const [searchBy, setSearchBy] = useState<"title" | "author">("title");
    const [results, setResults] = useState<OpenLibrarySearchResult[]>([]);
    const [selectedKey, setSelectedKey] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [hasSearched, setHasSearched] = useState(false);

    const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const searchTerm = query.trim();
        if (!searchTerm || !user) return;

        setLoading(true);
        setError(null);
        setSelectedKey(null);
        setHasSearched(true);
        try {
            const books = await searchOpenLibraryBooks(searchTerm, searchBy, user.token);
            setResults(books);
        } catch {
            setResults([]);
            setError("Book search is currently unavailable. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box component="section" aria-label="Search Open Library" sx={{ maxWidth: 900, mx: "auto", py: 1 }}>
            <Typography variant="h6" gutterBottom>Find a book in Open Library</Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
                Search by title or author, then select a result to review it.
            </Typography>

            <Stack component="form" direction={{ xs: "column", sm: "row" }} spacing={1.5} onSubmit={handleSearch}>
                <TextField
                    fullWidth
                    label={searchBy === "title" ? "Book title" : "Author name"}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    inputProps={{ maxLength: 200 }}
                    placeholder={searchBy === "title" ? "e.g. The Hobbit" : "e.g. Ursula K. Le Guin"}
                />
                <FormControl sx={{ minWidth: { xs: "100%", sm: 150 } }}>
                    <InputLabel id="open-library-search-by-label">Search by</InputLabel>
                    <Select
                        labelId="open-library-search-by-label"
                        value={searchBy}
                        label="Search by"
                        onChange={(event) => setSearchBy(event.target.value as "title" | "author")}
                    >
                        <MenuItem value="title">Title</MenuItem>
                        <MenuItem value="author">Author</MenuItem>
                    </Select>
                </FormControl>
                <Button
                    type="submit"
                    variant="contained"
                    startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <Search />}
                    disabled={!query.trim() || loading || !user}
                    sx={{ minWidth: { xs: "100%", sm: 130 } }}
                    color={libTheme}
                >
                    Search
                </Button>
            </Stack>

            {!user && <Alert severity="info" sx={{ mt: 2 }}>Sign in to search for books.</Alert>}
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}

            {results.length > 0 && (
                <Box
                    aria-label="Open Library search results"
                    sx={{ mt: 2, maxHeight: 440, overflowY: "auto", pr: 1 }}
                >
                    <Stack spacing={1}>
                        {results.map((book) => {
                            const coverUrl = getCoverUrl(book);
                            const isSelected = selectedKey === book.key;
                            return (
                                <Card key={book.key} variant="outlined" sx={{ borderColor: isSelected ? "primary.main" : "divider" }}>
                                    <CardActionArea
                                        onClick={() => setSelectedKey(isSelected ? null : book.key)}
                                        aria-pressed={isSelected}
                                    >
                                        <Stack direction="row" sx={{ minHeight: 118 }}>
                                            {coverUrl ? (
                                                <CardMedia
                                                    component="img"
                                                    image={coverUrl}
                                                    alt={`Cover of ${book.title}`}
                                                    sx={{ width: 78, flexShrink: 0, objectFit: "cover" }}
                                                />
                                            ) : (
                                                <Box sx={{ width: 78, flexShrink: 0, display: "grid", placeItems: "center", bgcolor: "action.hover" }}>
                                                    <Typography variant="caption" color="text.secondary" textAlign="center">No cover</Typography>
                                                </Box>
                                            )}
                                            <CardContent sx={{ flex: 1, minWidth: 0 }}>
                                                <Typography variant="subtitle1" fontWeight={600}>{book.title}</Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {book.author_name?.join(", ") || "Author unknown"}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {book.first_publish_year ? `First published ${book.first_publish_year}` : "Publication year unknown"}
                                                    {book.edition_count ? ` · ${book.edition_count} editions` : ""}
                                                </Typography>
                                                {isSelected && <Typography variant="caption" display="block" color="primary.main" sx={{ mt: 0.5 }}>Selected</Typography>}
                                            </CardContent>
                                        </Stack>
                                    </CardActionArea>
                                </Card>
                            );
                        })}
                    </Stack>
                </Box>
            )}

            {!loading && hasSearched && !error && results.length === 0 && (
                <Alert severity="info" sx={{ mt: 2 }}>No books found. Try another title or author.</Alert>
            )}
            {selectedKey && (
                <Alert severity="success" sx={{ mt: 2 }}>
                    Book selected. Review and add confirmation will be connected in the next step.
                </Alert>
            )}
        </Box>
    );
}
