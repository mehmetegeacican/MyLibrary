import { Checkbox, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableFooter, TableHead, TablePagination, TableRow, Tooltip } from '@mui/material';
import React, { Fragment, useEffect, useMemo } from 'react';
import FilterListIcon from '@mui/icons-material/FilterList';
import ExportIcon from '@mui/icons-material/GetApp';
import ImportIcon from '@mui/icons-material/FileUpload';
import {
    DeleteModal,
    UpdateModal,
    ExportModal,
    ImportModal,
    BookDataModal,
    RatingModal
} from '../modals';
import { IAuthor, IBook, ICategory } from '../../interfaces/DataInterfaces';
import { isIAuthor, isIBook, isICategory, renderAuthorRow, renderBookRow, renderCategoryRow } from './DataRow';
import DeleteIcon from '@mui/icons-material/Delete';
import FilterModal from '../modals/FilterModal';
import { useFilterModal } from '../../hooks/modalHooks';

interface TableInterfaces<T> {
    headers: string[];
    tableDatas: T;
}

export default function DataTable({ headers, tableDatas }: TableInterfaces<IBook[] | ICategory[] | IAuthor[]>) {
    const [page, setPage] = React.useState(0);
    const [rowsPerPage, setRowsPerPage] = React.useState(1);

    const [openDelete, setOpenDelete] = React.useState<boolean>(false);
    const [openDeleteMultiple, setOpenDeleteMultiple] = React.useState<boolean>(false);
    const [openUpdate, setOpenUpdate] = React.useState<boolean>(false);
    const [openFilter, setOpenFilter] = React.useState<boolean>(false);
    const [openExport, setOpenExport] = React.useState<boolean>(false);
    const [openImport, setOpenImport] = React.useState<boolean>(false);
    const [openView, setOpenView] = React.useState<boolean>(false);
    const [openRating, setOpenRating] = React.useState<boolean>(false);

    const [selectedDeleteItem, setSelectedDeleteItem] = React.useState<IBook | ICategory>();
    const [selectedIds, setSelectedIds] = React.useState<number[]>([]);
    const [selectedItem, setSelectedItem] = React.useState<IBook | ICategory>();
    const [filterChips, setFilterChips] = React.useState<string[]>([]);

    const [bookData, setBookData] = React.useState<IBook>();
    const [bookDataType, setBookDataType] = React.useState<string>("Category");

    const { filterDataByFilterInputs } = useFilterModal(filterChips, tableDatas);

    const handleChangePage = (_: React.MouseEvent<HTMLButtonElement> | null, newPage: number) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleOpenUpdate = (item: any) => {
        setOpenUpdate(true);
        setSelectedItem(item);
    };

    const handleOpenDelete = (item: any) => {
        setOpenDelete(true);
        setSelectedDeleteItem(item);
    }

    const handleOpenBookView = (item: IBook, type: string) => {
        setOpenView(true)
        setBookData(item);
        setBookDataType(type);
    }

    const handleOpenRating = (item: IBook) => {
        setOpenRating(true);
        setBookData(item);
    }

    const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>, id: number) => {
        if (event.target.checked) {
            if (!selectedIds.includes(id)) {
                setSelectedIds((prev) => [...prev, id]);
            }
        }
        else if (selectedIds.includes(id)) {
            const index = selectedIds.indexOf(id);
            setSelectedIds((prev) => [...prev.slice(0, index), ...prev.slice(index + 1)]);
        }
    };

    const checkWhichRowsToShow = (currentPage: number, currentRowsPerPage: number, index: number) => {
        const multiplied = currentPage * currentRowsPerPage;
        return index >= multiplied && index < multiplied + currentRowsPerPage;
    }

    function renderTableCell<T>(value: T) {
        if (value && isIBook(value)) {
            return <Fragment>{renderBookRow(value, () => handleOpenUpdate(value), () => handleOpenDelete(value), (type: string) => handleOpenBookView(value, type), () => handleOpenRating(value))}</Fragment>;
        }
        if (value && isICategory(value)) {
            return <Fragment>{renderCategoryRow(value, () => handleOpenUpdate(value), () => handleOpenDelete(value))}</Fragment>;
        }
        if (value && isIAuthor(value)) {
            return <Fragment>{renderAuthorRow(value, () => handleOpenUpdate(value), () => handleOpenDelete(value))}</Fragment>;
        }
    }

    useEffect(() => {
        if (selectedItem) setOpenUpdate(true);
    }, [selectedItem]);

    useEffect(() => {
        if (selectedDeleteItem) setOpenDelete(true);
    }, [selectedDeleteItem]);

    const filteredDatas = useMemo(() => {
        setPage(0);
        return filterDataByFilterInputs(tableDatas, filterChips).sort((a, b) => a.id - b.id);
    }, [tableDatas, filterChips]);

    return (
        <Fragment>
            <TableContainer component={Paper} sx={{ width: '100%', maxWidth: '100%', overflowX: 'auto' }}>
                <Table size="small" sx={{ minWidth: 280 }}>
                    <TableHead>
                        <TableRow>
                            <TableCell align="center">
                                <Tooltip title="Filter Items" arrow placement="top-start" onClick={() => setOpenFilter(true)}>
                                    <IconButton aria-label="filter"><FilterListIcon /></IconButton>
                                </Tooltip>
                            </TableCell>
                            <TableCell align="center">
                                <Tooltip title="Export Items to Excel" arrow placement="top-start">
                                    <IconButton aria-label="export" color="success" onClick={() => setOpenExport(true)}><ExportIcon /></IconButton>
                                </Tooltip>
                            </TableCell>
                            <TableCell align="center">
                                <Tooltip title="Import Excel File to Table" arrow placement="top-start">
                                    <IconButton aria-label="import" color="default" onClick={() => setOpenImport(true)}><ImportIcon /></IconButton>
                                </Tooltip>
                            </TableCell>
                            <TableCell align="center">
                                <Tooltip title="Delete Multiple" arrow placement="top-start">
                                    <IconButton aria-label="delete multiple" color="error" onClick={() => setOpenDeleteMultiple(true)}><DeleteIcon /></IconButton>
                                </Tooltip>
                            </TableCell>
                        </TableRow>
                    </TableHead>
                </Table>
            </TableContainer>
            <TableContainer
                component={Paper}
                sx={{
                    width: '100%',
                    maxWidth: '100%',
                    minHeight: 100,
                    maxHeight: 450,
                    overflow: 'auto',
                }}
            >
                <Table stickyHeader size="small" sx={{ minWidth: { xs: Math.max(600, (headers.length + 1) * 90), sm: '100%' } }}>
                    <TableHead>
                        <TableRow>
                            {headers.map((header: string) => <TableCell key={header} align="center">{header}</TableCell>)}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {tableDatas && filteredDatas.map((item: any, index: number) => (
                            checkWhichRowsToShow(page, rowsPerPage, index) ? (
                                <TableRow key={index} hover>
                                    <TableCell padding="checkbox" align="center">
                                        <Checkbox
                                            color="primary"
                                            checked={selectedIds.includes(item.id)}
                                            onChange={(e) => handleSelectAllClick(e, item.id)}
                                            inputProps={{ 'aria-label': 'select row' }}
                                        />
                                    </TableCell>
                                    {renderTableCell(item)}
                                </TableRow>
                            ) : <TableRow key={index} />
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <TableContainer component={Paper} sx={{ width: '100%', maxWidth: '100%', overflowX: 'auto' }}>
                <Table>
                    <TableFooter>
                        <TableRow>
                            <TablePagination
                                align="center"
                                rowsPerPageOptions={[1, 5, 10]}
                                colSpan={1}
                                count={filteredDatas.length}
                                rowsPerPage={rowsPerPage}
                                onPageChange={handleChangePage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                                page={page}
                                sx={{
                                    '& .MuiTablePagination-toolbar': {
                                        flexWrap: { xs: 'wrap', sm: 'nowrap' },
                                        justifyContent: { xs: 'center', sm: 'flex-end' },
                                        px: { xs: 1, sm: 2 },
                                    },
                                }}
                            />
                        </TableRow>
                    </TableFooter>
                </Table>
            </TableContainer>
            {<UpdateModal open={openUpdate} handleClose={() => setOpenUpdate(false)} data={selectedItem!} />}
            {<DeleteModal open={openDelete} handleClose={() => setOpenDelete(false)} data={selectedDeleteItem!} />}
            {<FilterModal open={openFilter} handleClose={() => setOpenFilter(false)} exampleData={tableDatas[0]!} setFilterChips={setFilterChips} />}
            {<DeleteModal open={openDeleteMultiple} handleClose={() => setOpenDeleteMultiple(false)} data={tableDatas[0]} selectedIds={selectedIds} />}
            {<ExportModal open={openExport} handleClose={() => setOpenExport(false)} data={filteredDatas} />}
            {<ImportModal open={openImport} handleClose={() => setOpenImport(false)} data={tableDatas[0]} />}
            {<BookDataModal open={openView} handleClose={() => setOpenView(false)} data={bookData!} type={bookDataType} />}
            {(bookData?.liked || bookData?.influence) && <RatingModal open={openRating} handleClose={() => setOpenRating(false)} book={bookData!} />}
        </Fragment>
    )
}
