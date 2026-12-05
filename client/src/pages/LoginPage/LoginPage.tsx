import { Alert, Avatar, Box, Button, Container, Divider, Grid, IconButton, Paper, Stack, Typography } from '@mui/material';
import React, { useState } from 'react';
import { Fragment } from 'react';
import StringValueField from '../../components/forms/StringValueField';
import { useAuthForms } from '../../hooks/formHooks';
import { VisibilityOff, Visibility, LockOutlined } from '@mui/icons-material';

interface IAuthForm {
    name: string;
    setName: Function;
    password: string;
    setPassword: Function;
}

export const LoginForm = ({ name, setName, password, setPassword }: IAuthForm) => {
    const { loginUser, error, message } = useAuthForms();
    const [passwVisible, setPasswVisible] = useState(true);

    const submit = async () => {
        await loginUser(name, password);
    }

    return (
        <Fragment>
            <Stack spacing={2} alignContent="center" sx={{ width: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mr: 2, alignSelf: 'center' }}>
                    <Typography variant="h5" color="primary">Login</Typography>
                    <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}><LockOutlined /></Avatar>
                </Box>
                <Divider />
                <Stack spacing={2} direction={{ xs: 'column', sm: 'row' }} alignItems="center" sx={{ width: '100%' }}>
                    <StringValueField label="Enter Email" data={name} setter={setName} />
                    <StringValueField label="Enter Password" data={password} setter={setPassword} password={passwVisible} />
                    <IconButton aria-label="toggle password visibility" onClick={() => setPasswVisible(!passwVisible)} edge="end">
                        {passwVisible ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                </Stack>
                <Divider />
                <Button sx={{ alignSelf: 'center', width: { xs: '100%', sm: 200 } }} variant="outlined" color="secondary" onClick={submit}>Login</Button>
                {error && <Alert severity="error">{message}</Alert>}
            </Stack>
        </Fragment>
    );
}

export default function LoginPage() {
    const [username, setUsername] = React.useState<string>("");
    const [password, setPassword] = React.useState<string>("");
    return (
        <Container maxWidth="sm" sx={{ mt: { xs: 2, sm: 4 }, mb: 4, px: { xs: 2, sm: 3 } }}>
            <Grid container spacing={3}>
                <Grid item xs={12}>
                    <Paper sx={{ p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column' }}>
                        <LoginForm name={username} setName={setUsername} password={password} setPassword={setPassword} />
                    </Paper>
                </Grid>
            </Grid>
        </Container>
    )
}
