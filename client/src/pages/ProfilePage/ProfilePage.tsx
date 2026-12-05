import { Container, FormControlLabel, Grid, Paper, Radio, RadioGroup, Stack, Typography } from '@mui/material'
import { useAuthContext } from '../../hooks/contextHooks'
import { ProfileForm } from './components';
import { useLibraryTheme } from '../../hooks/theme/useLibraryTheme';
import { updateUser } from '../../apis/userApis';
import LightAndDarkSwitch from './components/switch/LightAndDarkSwitch';

export default function ProfilePage() {
    const { user, dispatch } = useAuthContext();
    const { libTheme } = useLibraryTheme();

    const handleColorSwitch = async (e: { target: { value: any; }; }) => {
        dispatch({
            type: 'SET_THEME_COLOR',
            payload: e.target.value
        });
        if (user?.id && user) {
            await updateUser(user.id.toString(), { theme_color: e.target.value }, user.token);
        }
    }

    return (
        <Container maxWidth="lg" sx={{ mt: { xs: 2, sm: 4 }, mb: 4, px: { xs: 1.5, sm: 3 } }}>
            <Grid container spacing={{ xs: 2, sm: 3 }}>
                <Grid item xs={12}>
                    <Paper sx={{ p: { xs: 2, sm: 3 }, minHeight: { xs: 0, sm: 270 } }}>
                        <ProfileForm />
                    </Paper>
                </Grid>
                <Grid item xs={12}>
                    <Paper sx={{ p: { xs: 2, sm: 3 }, minHeight: 120 }}>
                        <Typography sx={{ mb: 2 }} variant="h6" color={libTheme}>
                            Select Theme Mode
                        </Typography>
                        <Stack direction="row" alignItems="center">
                            <LightAndDarkSwitch />
                        </Stack>
                    </Paper>
                </Grid>
                <Grid item xs={12}>
                    <Paper sx={{ p: { xs: 2, sm: 3 }, minHeight: 120 }}>
                        <Typography sx={{ mb: 2 }} variant="h6" color={libTheme}>
                            Select Theme Color
                        </Typography>
                        <RadioGroup
                            name="theme-color"
                            value={libTheme}
                            onChange={handleColorSwitch}
                            sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                flexWrap: 'wrap',
                                columnGap: { xs: 0.5, sm: 1 },
                                rowGap: 0,
                            }}
                        >
                            <FormControlLabel value="primary" control={<Radio color="primary" />} label="Blue" sx={{ mr: { xs: 1, sm: 2 } }} />
                            <FormControlLabel value="secondary" control={<Radio color="secondary" />} label="Purple" sx={{ mr: { xs: 1, sm: 2 } }} />
                            <FormControlLabel value="success" control={<Radio color="success" />} label="Green" sx={{ mr: { xs: 1, sm: 2 } }} />
                            <FormControlLabel value="error" control={<Radio color="error" />} label="Red" sx={{ mr: { xs: 1, sm: 2 } }} />
                            <FormControlLabel value="warning" control={<Radio color="warning" />} label="Orange" sx={{ mr: { xs: 1, sm: 2 } }} />
                        </RadioGroup>
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    )
}
