import { Badge, IconButton, Toolbar, Typography, styled, useMediaQuery, useTheme } from '@mui/material';
import { drawerWidth } from '../constants/sizes';
import MuiAppBar, { AppBarProps as MuiAppBarProps } from '@mui/material/AppBar';
import { Menu, Person } from '@mui/icons-material';
import React, { useMemo } from 'react';
import DropdownMenu from '../components/dropdown/DropdownMenu';
import { useAuthContext } from '../hooks/contextHooks/useAuthContext';
import { AppBarPropsColorOverrides } from '@mui/material/AppBar';
import { OverridableStringUnion } from '@mui/types';

declare module '@mui/material/AppBar' {
    interface AppBarPropsColorOverrides {
        success: true;
        warning: true;
        error: true;
    }
}

interface AppBarProps extends MuiAppBarProps {
    open?: boolean;
}

interface NavbarProps {
    open: boolean;
    toggleDrawer: Function;
}

const AppBar = styled(MuiAppBar, {
    shouldForwardProp: (prop) => prop !== 'open',
})<AppBarProps>(({ theme, open }) => ({
    zIndex: theme.zIndex.drawer + 1,
    transition: theme.transitions.create(['width', 'margin'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen,
    }),
    ...(open && {
        [theme.breakpoints.up('sm')]: {
            marginLeft: drawerWidth,
            width: `calc(100% - ${drawerWidth}px)`,
            transition: theme.transitions.create(['width', 'margin'], {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
            }),
        },
    }),
    [theme.breakpoints.down('sm')]: {
        zIndex: theme.zIndex.drawer - 1,
        width: '100%',
        marginLeft: 0,
    },
}));

export default function Navbar({ open, toggleDrawer }: NavbarProps) {
    const [openMenu, setOpenMenu] = React.useState<boolean>(false);
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const { themeColor } = useAuthContext();
    const isMobile = useMediaQuery(useTheme().breakpoints.down('sm'));

    const theme: OverridableStringUnion<"primary" | "secondary" | "error" | "warning" | "success" | "transparent", AppBarPropsColorOverrides> = useMemo(() => {
        switch (themeColor) {
            case 'primary': return 'primary';
            case 'secondary': return 'secondary';
            case 'error': return 'error';
            case 'warning': return 'warning';
            case 'success': return 'success';
            default: return 'secondary';
        }
    }, [themeColor]);

    const handleToggle = (event: React.MouseEvent<HTMLElement>) => {
        setOpenMenu((prevOpen) => !prevOpen);
        setAnchorEl(event.currentTarget);
    };

    const handleClose = (_: Event | React.SyntheticEvent) => {
        setAnchorEl(null);
        setOpenMenu(false);
    };

    return (
        <AppBar position="absolute" open={open} color={theme}>
            <Toolbar sx={{ pr: { xs: 1, sm: '25px' } }}>
                <IconButton
                    edge="start"
                    color="inherit"
                    aria-label={open && isMobile ? 'close drawer' : 'open drawer'}
                    onClick={() => toggleDrawer()}
                    sx={{ ...(open && !isMobile && { display: 'none' }) }}
                >
                    <Menu />
                </IconButton>
                <Typography component="h1" variant="h6" color="inherit" noWrap sx={{ flexGrow: 1, minWidth: 0 }}>
                    My library
                </Typography>
                <IconButton color="inherit" onClick={handleToggle} aria-label="open account menu">
                    <Badge><Person /></Badge>
                    <DropdownMenu open={openMenu} anchor={anchorEl || null} handleClose={handleClose} />
                </IconButton>
            </Toolbar>
        </AppBar>
    )
}
