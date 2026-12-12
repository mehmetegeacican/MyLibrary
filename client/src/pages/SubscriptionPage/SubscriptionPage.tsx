import { useEffect, useState } from 'react';
import { Alert, Box, Button, Chip, Container, Grid, List, ListItem, ListItemIcon, ListItemText, Paper, Stack, Typography } from '@mui/material';
import { Check } from '@mui/icons-material';
import { SUBSCRIPTION_METHOD } from '../../enums/enums';
import { useAuthContext } from '../../hooks/contextHooks';
import { useLibraryTheme } from '../../hooks/theme/useLibraryTheme';
import { createCheckoutSession, createPortalSession } from '../../apis/subscriptionApis';
import { useLocation } from 'react-router-dom';

// Placeholder price: set your real one before launch.
const PLANS = [
    {
        id: SUBSCRIPTION_METHOD.DEFAULT,
        name: 'Free',
        price: '$0',
        summary: 'Everything you need to keep track of your books.',
        features: ['Books, authors and categories', 'Essays', 'Annotations'],
    },
    {
        id: SUBSCRIPTION_METHOD.PRO,
        name: 'Pro',
        price: '$5',
        summary: 'See the patterns in what you read.',
        features: ['Everything in Free', 'Reading statistics and comparison charts', 'Mind maps', 'Influence ratings for your books'],
    },
];

export default function SubscriptionPage() {
    const { plan, user } = useAuthContext();
    const { libTheme: color } = useLibraryTheme();
    const isPro = plan === SUBSCRIPTION_METHOD.PRO;
    const [showNotice, setShowNotice] = useState(false);
    const [loading, setLoading] = useState(false);
    const location = useLocation();


    // Stripe Checkout will be started here in the next step.
    const handleUpgrade = () => setShowNotice(true);

    const handleUpgradeStripe = async () => {
        try {
            setLoading(true);
            if (!user?.token) {
                throw new Error('You must be signed in to start checkout.');
            }
            const checkoutUrl = await createCheckoutSession(user.token);
            window.location.href = checkoutUrl;
        } catch (error) {
            console.error('Failed to create Stripe checkout session:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleManageSubscription = async () => {
        try {
            setLoading(true);
            const stripeWindow = window.open('about:blank', '_blank');
            if (!user?.token) {
                throw new Error('You must be signed in to start checkout.');
            }
            const portalUrl = await createPortalSession(user.token);
            if (stripeWindow) {
                stripeWindow.location.href = portalUrl;
            } else {
                window.location.href = portalUrl;
            }
        } catch (error) {
            console.error('Failed to open Stripe customer portal:', error);
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        const params = new URLSearchParams(location.search);

        if (params.get('checkout') === 'success') {
            window.history.replaceState(
                {},
                document.title,
                location.pathname
            );
            //window.location.reload();
        }
    }, [location.search]);


    return (
        <Container maxWidth="md" sx={{ mt: { xs: 2, sm: 4 }, mb: 4, px: { xs: 1.5, sm: 3 } }}>
            <Typography variant="h4" component="h2" sx={{ mb: 0.5 }}>
                Choose your plan
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
                You are on the {isPro ? 'Pro' : 'Free'} plan.
            </Typography>

            {showNotice && (
                <Alert severity="info" onClose={() => setShowNotice(false)} sx={{ mb: 2 }}>
                    Payments aren't available yet. You have not been charged.
                </Alert>
            )}

            <Grid container spacing={{ xs: 2, sm: 3 }}>
                {PLANS.map(({ id, name, price, summary, features }) => {
                    const isProCard = id === SUBSCRIPTION_METHOD.PRO;
                    const isCurrent = isProCard === isPro;

                    return (
                        <Grid item xs={12} sm={6} key={id}>
                            <Paper
                                sx={{
                                    p: { xs: 2, sm: 3 },
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    borderTop: 6,
                                    borderColor: isProCard ? `${color}.main` : 'divider',
                                }}
                            >
                                <Stack direction="row" justifyContent="space-between" alignItems="center">
                                    <Typography variant="h6" component="h3">{name}</Typography>
                                    {isCurrent && <Chip label="Current plan" size="small" color={color} variant="outlined" />}
                                </Stack>
                                <Box sx={{ my: 1.5 }}>
                                    <Typography variant="h3" component="span">{price}</Typography>
                                    <Typography component="span" color="text.secondary"> / month</Typography>
                                </Box>
                                <Typography color="text.secondary">{summary}</Typography>
                                <List dense sx={{ flexGrow: 1, my: 1 }}>
                                    {features.map((feature) => (
                                        <ListItem key={feature} disableGutters>
                                            <ListItemIcon sx={{ minWidth: 32 }}>
                                                <Check fontSize="small" color={color} />
                                            </ListItemIcon>
                                            <ListItemText primary={feature} />
                                        </ListItem>
                                    ))}
                                </List>
                                {isProCard && !isPro && (
                                    <Button variant="contained" color={color} size="large" fullWidth onClick={handleUpgradeStripe} disabled={loading}>
                                        Upgrade to Pro
                                    </Button>
                                )}
                                {isProCard && isPro && (
                                    <Button
                                        variant="outlined"
                                        color={color}
                                        size="large"
                                        fullWidth
                                        onClick={handleManageSubscription}
                                        disabled={loading}
                                    >
                                        {loading ? 'Redirecting...' : 'Manage Subscription'}
                                    </Button>
                                )}
                            </Paper>
                        </Grid>
                    );
                })}
            </Grid>
        </Container>
    );
}