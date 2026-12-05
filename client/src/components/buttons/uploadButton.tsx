import { Box, Button, styled, useMediaQuery, useTheme } from '@mui/material'
import { useLibraryTheme } from '../../hooks/theme/useLibraryTheme';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

type UploadButtonInterface = {
    title: string;
    imagePath?: string;
    imageFile?: File | null;
    setImagePath?: Function;
    setImageFile?: Function;
}

export default function UploadButton({ title, imagePath, imageFile, setImageFile, setImagePath }: UploadButtonInterface) {
    const { libTheme } = useLibraryTheme();

    const VisuallyHiddenInput = styled('input')({
        clip: 'rect(0 0 0 0)',
        clipPath: 'inset(50%)',
        height: 1,
        overflow: 'hidden',
        position: 'absolute',
        bottom: 0,
        left: 0,
        whiteSpace: 'nowrap',
        width: 1,
    });

    return (
        <Button
            component="label"
            variant="contained"
            color={libTheme}
            tabIndex={-1}
            startIcon={<CloudUploadIcon sx={{ height: 25, width: 25, transition: '0.2s ease' }} />}
            sx={{
                width: { xs: '100%', sm: 'fit-content' },
                maxWidth: '100%',
                minHeight: 40,
                alignSelf: { xs: 'stretch', sm: 'flex-start' },
                '& .MuiButton-startIcon': { mr: 1 },
            }}
        >
            <Box
                component="span"
                sx={{
                    minWidth: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                }}
            >
                {imagePath ? (imagePath.length > 28 ? `${imagePath.substring(0, 25)}...` : imagePath) : title}
            </Box>
            <VisuallyHiddenInput
                type="file"
                multiple={false}
                onChange={(event) => {
                    const files = event.target.files;
                    if (files && files.length > 0) {
                        if (setImagePath) setImagePath(files[0].name);
                        if (setImageFile) setImageFile(files[0]);
                    }
                }}
            />
        </Button>
    )
}
