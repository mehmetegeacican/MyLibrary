import React from 'react';
import { Button, Container, Stack, Grid, TablePagination, Avatar, Typography, darken, Dialog, DialogTitle, DialogContent, IconButton, Box, Rating, TableFooter, TableRow, Table } from '@mui/material'
import { useState, useMemo, useEffect, useCallback } from 'react'
import { useLibraryTheme } from '../../hooks/theme/useLibraryTheme';
import { useAuthContext, useLibraryDataContext } from '../../hooks/contextHooks';
import { IBook } from '../../interfaces/DataInterfaces';
import { FilterModal, UpdateModal, ExportModal, ImportModal, DeleteModal } from '../modals';
import { fetchAllBooks } from '../../apis/bookApi';
import { Image } from 'antd';
import ExportIcon from '@mui/icons-material/GetApp';
import ImportIcon from '@mui/icons-material/FileUpload';
import { InfoOutlined, Book, Edit, FilterList, FavoriteBorder, Favorite, Delete, PostAdd } from '@mui/icons-material'
import { CREATE_UPDATE_FORM_FORMAT, SUBSCRIPTION_METHOD } from '../../enums/enums';
import { BookForm } from '../../pages/BooksPage/components';

const checkWhichRowsToShow = (page: number, rowsPerPage: number, index: number) => {
    const multiplied = page * rowsPerPage;
    return index >= multiplied && index < multiplied + rowsPerPage;
}

const CreateBookModel = ({ open, handleClose }: { open: boolean, handleClose: () => void }) => (
    <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        fullWidth
        maxWidth="md"
    >
        <DialogTitle id="alert-dialog-title">
            <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography color="info" variant="h6">Create</Typography>
                <Button onClick={handleClose}>Cancel</Button>
            </Stack>
        </DialogTitle>
        <DialogContent>
            <BookForm format={CREATE_UPDATE_FORM_FORMAT.CREATE} />
        </DialogContent>
    </Dialog>
)

export default function Shelflist() {
    const { libTheme } = useLibraryTheme();
    const { user, plan } = useAuthContext();
    const { books, bookTrigger, dispatch } = useLibraryDataContext();
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(6);
    const [openAdd, setOpenAdd] = useState<boolean>(false);
    const [openFilter, setOpenFilter] = useState<boolean>(false);
    const [filterChips, setFilterChips] = useState<string[]>([]);
    const [openUpdate, setOpenUpdate] = useState<boolean>(false);
    const [openExport, setOpenExport] = useState<boolean>(false);
    const [openImport, setOpenImport] = useState<boolean>(false);
    const [openDelete, setOpenDelete] = useState<boolean>(false);
    const [selectedBook, setSelectedBook] = useState<IBook | null>(null);

    const handleChangePage = (_: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const fetchData = useCallback(async () => {
        if (user) {
            const res = await fetchAllBooks(user.id, user.token);
            dispatch({ type: 'GET_BOOKS', payload: res });
        }
    }, [bookTrigger]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const avatarColor = useMemo(() => {
        switch (libTheme) {
            case 'primary': return '#2196f3';
            case 'secondary': return '#9c27b0';
            case 'success': return '#4caf50';
            case 'error': return '#c62828';
            case 'warning': return '#ff6f00';
            default: return 'blueviolet'
        }
    }, [libTheme]);

    const filteredBooks = useMemo(() => {
        setPage(0);
        if (!filterChips.length) return books;

        return books.filter((book) => filterChips.every((chip) => {
            const [filterType, filterValue] = chip.split('-');
            switch (filterType) {
                case 'Name': return book.name.includes(filterValue);
                case 'Author': return book.authors.includes(filterValue);
                case 'Categories': return book.category.includes(filterValue);
                case 'Language': return book.language?.includes(filterValue);
                case 'Status': return book.status === filterValue;
                default: return true;
            }
        }));
    }, [books, filterChips, bookTrigger]);

    const getImagePath = (imagePath: string | undefined) => {
        if (imagePath?.startsWith('http')) return imagePath;
        return `http://localhost:4008/images/books/${imagePath}`;
    }

    return (
        <Container maxWidth="xl" sx={{ px: { xs: 1, sm: 2 } }}>
            <Stack gap={{ xs: 2, sm: 3 }}>
                <Stack
                    direction="row"
                    justifyContent="space-evenly"
                    spacing={{ xs: 0.5, sm: 1 }}
                    sx={{ flexWrap: 'wrap', width: '100%' }}
                >
                    <Button color="info" variant="text" aria-label="Filter books" onClick={() => setOpenFilter(true)}><FilterList /></Button>
                    <Button color="success" variant="text" aria-label="Export books" onClick={() => setOpenExport(true)}><ExportIcon /></Button>
                    <Button color="secondary" variant="text" aria-label="Import books" onClick={() => setOpenImport(true)}><ImportIcon /></Button>
                    <Button color={libTheme} variant="text" aria-label="Add book" onClick={() => setOpenAdd(true)}><PostAdd /></Button>
                </Stack>
                <Grid
                    container
                    spacing={{ xs: 1, sm: 2 }}
                    sx={{
                        maxHeight: { xs: 'none', sm: 353 },
                        overflowY: { xs: 'visible', sm: 'auto' },
                        scrollbarWidth: 'none',
                    }}
                >
                    {filteredBooks.map((book: IBook, index: number) => {
                        if (!checkWhichRowsToShow(page, rowsPerPage, index)) return null;

                        return (
                            <Grid item xs={12} sm={4} md={3} lg={2} key={book.id}>
                                {book.imagePath ? (
                                    <Image
                                        src={getImagePath(book.imagePath)}
                                        width="100%"
                                        height={238}
                                        style={{ objectFit: 'cover', maxWidth: 180,display:'flex', justifySelf:"center" }}
                                    />
                                ) : (
                                    <Avatar
                                        onClick={() => { setSelectedBook(book); setOpenUpdate(true); }}
                                        sx={{
                                            width: '100%',
                                            maxWidth: 180,
                                            height: 238,
                                            mx: 'auto',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            backgroundColor: avatarColor,
                                            '&:hover': { backgroundColor: darken(avatarColor, 0.2) },
                                        }}
                                        variant="rounded"
                                    >
                                        <Book sx={{ height: 90, width: 90 }} />
                                    </Avatar>
                                )}
                                {!book.imagePath && (
                                    <Typography color={libTheme} sx={{ mt: 1, overflowWrap: 'anywhere', textAlign: 'center' }}>
                                        {book.name}
                                    </Typography>
                                )}
                                {book.imagePath && <>
                                    <Rating
                                        name="liked"
                                        value={parseInt(book.liked ?? "0")}
                                        readOnly
                                        size="medium"
                                        icon={<Favorite fontSize="inherit" />}
                                        emptyIcon={<FavoriteBorder fontSize="inherit" />}
                                        sx={{ color: 'red', display: 'flex', justifySelf: 'center', mt: 1, mb: 0.5 }}
                                    />
                                    {plan === SUBSCRIPTION_METHOD.PRO && <Rating
                                        name="influence"
                                        value={parseInt(book.influence ?? "0")}
                                        readOnly
                                        size="medium"
                                        sx={{ color: 'skyblue', display: 'flex', justifySelf: 'center', mb: 0.5 }}
                                    />}
                                    <Box sx={{ display: 'flex', justifyContent: 'space-evenly', alignItems: 'center' }}>
                                        <IconButton aria-label="view book information" color="info"><InfoOutlined /></IconButton>
                                        <IconButton aria-label="edit book" color="primary" onClick={() => { setSelectedBook(book); setOpenUpdate(true); }}><Edit /></IconButton>
                                        <IconButton aria-label="delete book" color="error" onClick={() => { setSelectedBook(book); setOpenDelete(true); }}><Delete /></IconButton>
                                    </Box>
                                </>}
                            </Grid>
                        );
                    })}
                </Grid>
                <Table sx={{ width: '100%', overflowX: 'auto' }}>
                    <TableFooter>
                        <TableRow>
                            <TablePagination
                                rowsPerPageOptions={[6, 12, 24]}
                                colSpan={100}
                                count={filteredBooks.length}
                                rowsPerPage={rowsPerPage}
                                page={page}
                                onPageChange={handleChangePage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                                sx={{
                                    '& .MuiTablePagination-toolbar': {
                                        flexWrap: { xs: 'wrap', sm: 'nowrap' },
                                        justifyContent: { xs: 'center', sm: 'flex-end' },
                                        px: { xs: 0, sm: 2 },
                                    },
                                }}
                            />
                        </TableRow>
                    </TableFooter>
                </Table>
            </Stack>
            {<FilterModal open={openFilter} handleClose={() => setOpenFilter(false)} exampleData={books[0]!} setFilterChips={setFilterChips} />}
            {<CreateBookModel open={openAdd} handleClose={() => setOpenAdd(false)} />}
            {<ExportModal open={openExport} handleClose={() => setOpenExport(false)} data={filteredBooks} />}
            {<ImportModal open={openImport} handleClose={() => setOpenImport(false)} data={books[0]} />}
            {selectedBook && <UpdateModal open={openUpdate} handleClose={() => setOpenUpdate(false)} data={selectedBook} />}
            {selectedBook && <DeleteModal open={openDelete} handleClose={() => setOpenDelete(false)} data={selectedBook} />}
        </Container>
    )
}
