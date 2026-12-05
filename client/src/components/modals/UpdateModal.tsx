import { Dialog, DialogTitle, DialogContent, Button, Stack, Alert, useMediaQuery, useTheme } from "@mui/material";
import { useCreateAndUpdateForm } from "../../hooks/formHooks";
import React from "react";
import { IBook, ICategory } from "../../interfaces/DataInterfaces";
import { isIAuthor, isIBook, isICategory } from "../tables/DataRow";
import { CREATE_UPDATE_FORM_FORMAT } from "../../enums/enums";
import { BookForm } from "../../pages/BooksPage/components";
import { AuthorForm } from "../../pages/AuthorsPage/components";
import { CategoryForm } from "../../pages/CategoriesPage/components";

interface UpdateModalInterface {
    open: boolean;
    handleClose: () => void;
    data: (IBook | ICategory);
}

export default function UpdateModal({ open, handleClose, data }: UpdateModalInterface) {
    const [formError, setFormError] = React.useState<boolean>(false);
    const [formMessage, setFormMessage] = React.useState<string>("");
    const [formSuccess, setFormSuccess] = React.useState<boolean>(false);
    const { error, message } = useCreateAndUpdateForm(formError, setFormError, formMessage, setFormMessage, formSuccess, setFormSuccess);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            aria-labelledby="update-dialog-title"
            aria-describedby="update-dialog-description"
            fullScreen={isMobile}
            fullWidth
            maxWidth="md"
            scroll="paper"
            PaperProps={{ sx: { maxHeight: { xs: '100dvh', sm: 'calc(100% - 64px)' } } }}
        >
            <DialogTitle id="update-dialog-title" sx={{ px: { xs: 2, sm: 3 }, py: 1.5 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                    Update
                    <Button onClick={handleClose}>Cancel</Button>
                </Stack>
            </DialogTitle>
            <DialogContent sx={{ px: { xs: 1.5, sm: 3 }, py: { xs: 1.5, sm: 2 } }} dividers>
                <Stack spacing={2} sx={{ width: '100%', minWidth: 0 }}>
                    {isIBook(data) && <BookForm format={CREATE_UPDATE_FORM_FORMAT.UPDATE} data={data} handleClose={handleClose} />}
                    {isICategory(data) && <CategoryForm format={CREATE_UPDATE_FORM_FORMAT.UPDATE} data={data} handleClose={handleClose} />}
                    {isIAuthor(data) && <AuthorForm format={CREATE_UPDATE_FORM_FORMAT.UPDATE} data={data} handleClose={handleClose} />}
                </Stack>
                {error && <Alert sx={{ mt: 2 }} severity="error">{message}</Alert>}
            </DialogContent>
        </Dialog>
    )
}
