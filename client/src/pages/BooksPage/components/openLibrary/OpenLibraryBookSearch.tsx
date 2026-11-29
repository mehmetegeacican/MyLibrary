import { Favorite, FavoriteBorder, Search } from "@mui/icons-material";
import {
    Alert,
    Autocomplete,
    Box,
    Button,
    Card,
    CardActionArea,
    CardContent,
    Chip,
    CircularProgress,
    Container,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Rating,
    Select,
    Stack,
    TextField,
    Typography
} from "@mui/material";
import axios from "axios";
import { FormEvent, useMemo, useState } from "react";
import {
    getOpenLibraryWork,
    OpenLibrarySearchResult,
    OpenLibraryWork,
    postNewBook,
    searchOpenLibraryBooks
} from "../../../../apis/bookApi";
import { useAuthContext, useLibraryDataContext } from "../../../../hooks/contextHooks";
import { useLibraryTheme } from "../../../../hooks/theme/useLibraryTheme";
import { langInterface } from "../../../../interfaces/FormInterfaces";
import Flag from "react-world-flags";
import MultipleSelectionAutocomplete from "../../../../components/forms/MultipleSelectionAutocomplete";
import { ICategory } from "../../../../interfaces/DataInterfaces";
import { Flex, Image } from "antd";

const languageList: langInterface[] = [
    { code: "TR", label: "Turkish" },
    { code: "GB", label: "English" },
]

const getLibraryLanguageCode = (openLibraryLanguage?: string) => {
    const code = openLibraryLanguage?.toLowerCase().split("/").pop();
    if (code === "tur" || code === "tr") return languageList[0];
    if (code === "eng" || code === "en" || code === "gb") return languageList[1];
    return languageList[1];
};

const getCoverUrl = (book: OpenLibrarySearchResult) => {
    if (book.coverUrl) return book.coverUrl;
    return book.cover_i ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` : undefined;
};

/** Search Open Library, review a selected work, and add it to MyBooks after confirmation. */
export default function OpenLibraryBookSearch() {
    const { user, plan } = useAuthContext();
    const { dispatch, bookTrigger, categories } = useLibraryDataContext();
    const { libTheme } = useLibraryTheme();
    const [query, setQuery] = useState("");
    const [searchBy, setSearchBy] = useState<"title" | "author">("title");
    const [results, setResults] = useState<OpenLibrarySearchResult[]>([]);
    const [selectedBook, setSelectedBook] = useState<OpenLibrarySearchResult | null>(null);
    const [selectedWork, setSelectedWork] = useState<OpenLibraryWork | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [workLoading, setWorkLoading] = useState(false);
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [dialogError, setDialogError] = useState<string | null>(null);
    const [hasSearched, setHasSearched] = useState(false);
    const [selectedLanguage, setSelectedLanguage] = useState<langInterface | null>(languageList[1]);
    const [selectedStatus, setSelectedStatus] = useState("Reading");
    const [liked, setLiked] = useState<number>(0);
    const [influence, setInfluence] = useState<number>(0);
    const [selectedCategories, setSelectedCategories] = useState<ICategory[]>([]);

    const categoryOptions = useMemo(() => {
        const existingCategoryNames = categories.map((category) => category.name);
        const suggestedSubjects = selectedWork?.subjects ?? [];
        return Array.from(new Set([...existingCategoryNames, ...suggestedSubjects]));
    }, [categories, selectedWork]);

    const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const searchTerm = query.trim();
        if (!searchTerm || !user) return;

        setLoading(true);
        setError(null);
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

    const handleSelectBook = async (book: OpenLibrarySearchResult) => {
        setSelectedBook(book);
        setSelectedWork(null);
        setSelectedLanguage(languageList[1]);
        setSelectedStatus("Reading");
        setLiked(0);
        setInfluence(0);
        setSelectedCategories([]);
        setDialogError(null);
        setDialogOpen(true);
        setWorkLoading(true);

        if (!user) {
            setDialogError("Please sign in to view and add books.");
            setWorkLoading(false);
            return;
        }

        try {
            const work = await getOpenLibraryWork(book.key, user.token);
            setSelectedWork(work);
            setSelectedLanguage(getLibraryLanguageCode(work.language));
        } catch {
            setDialogError("Could not load this book's details. You can cancel and select another result.");
        } finally {
            setWorkLoading(false);
        }
    };

    const handleCloseDialog = () => {
        if (adding) return;
        setDialogOpen(false);
        setSelectedBook(null);
        setSelectedWork(null);
        setDialogError(null);
    };

    const handleAddBook = async () => {
        if (!user || !selectedBook || !selectedWork || adding) return;

        setAdding(true);
        setDialogError(null);
        const description = selectedWork.description.trim() || "No description available.";
        const requestBody = {
            bookName: selectedWork.title || selectedBook.title,
            desc: description,
            bookAuthors: selectedBook.author_name ?? [],
            bookCategories: selectedCategories.map((category) => category.name),
            bookStatus: selectedStatus,
            userId: user.id,
            imagePath: selectedWork.coverUrl || getCoverUrl(selectedBook) || "",
            language: selectedLanguage?.code,
            liked: liked || null,
            influence: plan === "pro" && influence ? influence : null
        };

        try {
            const result = await postNewBook(requestBody, user.token);
            if (axios.isAxiosError(result)) {
                const apiError = result.response?.data?.error || result.response?.data?.message;
                throw new Error(apiError || result.message || "Could not add this book.");
            }
            dispatch({ type: "TRIGGER_BOOKS", payload: !bookTrigger });
            setDialogOpen(false);
            setSelectedBook(null);
            setSelectedWork(null);
        } catch (addError) {
            setDialogError(addError instanceof Error ? addError.message : "Could not add this book. Please try again.");
        } finally {
            setAdding(false);
        }
    };

    const selectedCover = selectedWork?.coverUrl || (selectedBook ? getCoverUrl(selectedBook) : undefined);

    return (
        <Box component="section" aria-label="Search Open Library" sx={{ maxWidth: 900, mx: "auto", py: 1 }}>
            <Typography variant="h6" gutterBottom>Find a book in Open Library</Typography>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
                Search by title or author, then select a result to review and add it to your library.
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
                <Box aria-label="Open Library search results" sx={{ mt: 2, maxHeight: 440, overflowY: "auto", pr: 1 }}>
                    <Stack spacing={1}>
                        {results.map((book) => {
                            const coverUrl = getCoverUrl(book);
                            return (
                                <Card key={book.key} variant="outlined">
                                    <CardActionArea onClick={() => handleSelectBook(book)}>
                                        <Stack direction="row" sx={{ minHeight: 118 }}>
                                            {coverUrl ? (
                                                <Image
                                                    src={coverUrl}
                                                    alt={`Cover of ${book.title}`}
                                                    style={{ width: 78, flexShrink: 0, objectFit: "cover" }}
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

            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle>Add book to your library?</DialogTitle>
                <DialogContent>
                    <DialogContentText sx={{ mb: 2 }}>
                        Review the book details and choose your library settings.
                    </DialogContentText>
                    <Flex justify="space-evenly">
                        {selectedBook && (
                            <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
                                {selectedCover ? (
                                    <Box
                                        component="img"
                                        src={selectedCover}
                                        alt={`Cover of ${selectedWork?.title || selectedBook.title}`}
                                        sx={{ width: 110, maxHeight: 200, objectFit: "contain", flexShrink: 0 }}
                                    />
                                ) : null}
                                <Box>
                                    <Typography variant="h6">{selectedWork?.title || selectedBook.title}</Typography>
                                    <Typography color="text.secondary">
                                        {selectedBook.author_name?.join(", ") || "Author unknown"}
                                    </Typography>
                                    {selectedBook.first_publish_year && (
                                        <Typography variant="body2" color="text.secondary">
                                            First published {selectedBook.first_publish_year}
                                        </Typography>
                                    )}
                                </Box>
                            </Stack>
                        )}
                        {workLoading && (
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ my: 2 }}>
                                <CircularProgress size={20} />
                                <Typography>Loading book details…</Typography>
                            </Stack>
                        )}
                        {!workLoading && selectedWork && (
                            <Typography variant="body2" sx={{ whiteSpace: "pre-line", maxHeight: 180, overflowY: "auto", mb: 2 }}>
                                {selectedWork.description || "No description available."}
                            </Typography>
                        )}
                    </Flex>
                    <Flex justify="space-evenly"> 
                        <Container>
                            <Stack spacing={2} sx={{ mt: 0.5 }}>

                                <MultipleSelectionAutocomplete
                                    label="Select Categories"
                                    placeholder='categories'
                                    dataset={categories}
                                    selected={selectedCategories}
                                    setSelected={setSelectedCategories}
                                />


                                <Stack direction={{ xs: "column", md: "row" }} spacing={3} alignItems={{ xs: "stretch", md: "center" }}>
                                    <FormControl fullWidth>
                                        <Autocomplete
                                            options={languageList}
                                            sx={{ width: '100%' }}
                                            value={selectedLanguage}
                                            onChange={(_, newValue: langInterface | null) => {
                                                setSelectedLanguage(newValue);
                                            }}
                                            renderOption={(props, option) => (
                                                <MenuItem {...props}>
                                                    <Box display="flex" alignItems="center">
                                                        <Flag code={option.code} style={{ width: 24, height: 18, marginRight: 8 }} />
                                                        <Typography>{option.label}</Typography>
                                                    </Box>
                                                </MenuItem>
                                            )}
                                            renderInput={(params) => <TextField {...params} label="Language" />}
                                        />

                                    </FormControl>

                                    <Stack sx={{ minWidth: 130 }}>
                                        <Typography component="legend">Liked</Typography>
                                        <Rating
                                            name="open-library-liked-rating"
                                            value={liked}
                                            icon={<Favorite fontSize="inherit" />}
                                            emptyIcon={<FavoriteBorder fontSize="inherit" />}
                                            sx={{ color: "error.main" }}
                                            onChange={(_, value) => setLiked(value ?? 0)}
                                        />
                                    </Stack>

                                    {plan === "pro" && (
                                        <Stack sx={{ minWidth: 150 }}>
                                            <Typography component="legend">Influence</Typography>
                                            <Rating
                                                name="open-library-influence-rating"
                                                value={influence}
                                                onChange={(_, value) => setInfluence(value ?? 0)}
                                            />
                                        </Stack>
                                    )}
                                </Stack>
                                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" aria-label="Book reading status">
                                    <Chip clickable onClick={() => setSelectedStatus("Read")} label="Read" color="error" variant={selectedStatus === "Read" ? "filled" : "outlined"} />
                                    <Chip clickable onClick={() => setSelectedStatus("Reading")} label="Reading" color="warning" variant={selectedStatus === "Reading" ? "filled" : "outlined"} />
                                    <Chip clickable onClick={() => setSelectedStatus("Will Read")} label="Will Read" color="success" variant={selectedStatus === "Will Read" ? "filled" : "outlined"} />
                                    <Chip clickable onClick={() => setSelectedStatus("Will Continue")} label="Will Continue" color="secondary" variant={selectedStatus === "Will Continue" ? "filled" : "outlined"} />
                                    <Chip clickable onClick={() => setSelectedStatus("Not Planned")} label="Not Planned" color="default" variant={selectedStatus === "Not Planned" ? "filled" : "outlined"} />
                                </Stack>
                            </Stack>
                        </Container>
                    </Flex>




                    {dialogError && <Alert severity="error" sx={{ mt: 2 }}>{dialogError}</Alert>}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog} disabled={adding}>Cancel</Button>
                    <Button
                        onClick={handleAddBook}
                        variant="contained"
                        color={libTheme}
                        disabled={workLoading || !selectedWork || adding}
                        startIcon={adding ? <CircularProgress size={18} color="inherit" /> : undefined}
                    >
                        {adding ? "Adding…" : "Yes, add book"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
