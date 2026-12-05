import { Container, FormControl, Grid, MenuItem, Paper, Select, SelectChangeEvent } from '@mui/material'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuthContext, useLibraryDataContext } from '../../hooks/contextHooks';
import { fetchAllBookCountsByAuthor, fetchAllBookCountsByCategory, fetchAllLikedAvgByAuthor, fetchAllLikedAvgByCategory } from '../../apis/statApi';
import PolarAreaChart from '../../data/charts/PolarAreaChart';
import { IAuthor } from '../../interfaces/DataInterfaces';
import BarChart from '../../data/charts/BarChart';
import DougnutChart from '../../data/charts/DougnutChart';
import ComparisonChart from '../../components/comparisonChart/comparisonChart';

export default function Statistics() {
    const { user } = useAuthContext();
    const { books, authors } = useLibraryDataContext();
    const [bookCountByAuthor, setBookCountByAuthor] = useState<any>();
    const [bookCountByCategory, setBookCountByCategory] = useState<any>();
    const [likedAvgByAuthor, setLikedAvgByAuthor] = useState<any>();
    const [likeAvgByCategory, setLikeAvgByCategory] = useState<any>();
    const [graphT, setGraphT] = useState<string>("Polar Area");
    const selectedAuthors: string[] = [];

    const [authorMenu, setAuthorMenu] = useState("Most Frequent");
    const [authorLimit, setAuthorLimit] = useState(10);

    const AuthorMenuSelect = () => {
        const handleChange = (event: SelectChangeEvent) => setAuthorMenu(event.target.value as string);
        return (
            <FormControl sx={{ m: 0.5, minWidth: 80 }}>
                <Select labelId="authorMenuLabel" id="authorMenuSelect" value={authorMenu} onChange={handleChange}>
                    <MenuItem value="Most Frequent">Most Frequent</MenuItem>
                    <MenuItem value="Least Frequent">Least Frequent</MenuItem>
                </Select>
            </FormControl>
        )
    };

    const GraphTypeSelect = () => {
        const handleChange = (event: SelectChangeEvent) => setGraphT(event.target.value as string);
        return (
            <FormControl sx={{ m: 0.5, minWidth: 80 }}>
                <Select labelId="authorMenuLabel" id="authorMenuSelect" value={graphT} onChange={handleChange}>
                    <MenuItem value="Bar">Bar Graph</MenuItem>
                    <MenuItem value="Dougnut">Dougnut Chart</MenuItem>
                    <MenuItem value="Polar Area">Polar Area</MenuItem>
                </Select>
            </FormControl>
        )
    };

    const FrequencySelect = () => {
        const handleChange = (event: SelectChangeEvent) => setAuthorLimit(parseInt(event.target.value));
        return (
            <FormControl sx={{ m: 0.5, minWidth: 80 }}>
                <Select labelId="authorMenuLabel" id="authorMenuSelect" value={authorLimit.toString()} onChange={handleChange}>
                    {[5, 10, 15, 20, 25].map((limit) => <MenuItem key={limit} value={limit.toString()}>{limit}</MenuItem>)}
                </Select>
            </FormControl>
        )
    };

    const fetchStats = useCallback(async () => {
        if (user) {
            const resBook = await fetchAllBookCountsByAuthor(user.id, user.token);
            const resCategory = await fetchAllBookCountsByCategory(user.id, user.token);
            const resAvgAuthor = await fetchAllLikedAvgByAuthor(user.id, user.token);
            const resAvgCategory = await fetchAllLikedAvgByCategory(user.id, user.token);
            setBookCountByAuthor(resBook);
            setBookCountByCategory(resCategory);
            setLikedAvgByAuthor(resAvgAuthor);
            setLikeAvgByCategory(resAvgCategory);
        }
    }, [books]);

    const memoizedAuthorNames = useMemo<string[]>(() => authors.map((author: IAuthor) => author.authorName), [authors, authorMenu]);

    const memoizedAuthorStats = useMemo(() => {
        if (!Array.isArray(bookCountByAuthor)) return [];
        if (authorMenu === 'Most Frequent') return bookCountByAuthor.slice(0, authorLimit) || [];
        if (authorMenu === 'Least Frequent') return bookCountByAuthor.slice(-authorLimit) || [];
        if (authorMenu === 'Select Manually') return bookCountByAuthor.filter((stat) => selectedAuthors.includes(stat.author_name));
        return bookCountByAuthor;
    }, [bookCountByAuthor, authorMenu, authorLimit, selectedAuthors]);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    const Graph = () => {
        if (graphT === 'Bar') return <BarChart chartData={memoizedAuthorStats} />;
        if (graphT === 'Dougnut') return <DougnutChart chartData={memoizedAuthorStats} />;
        return <PolarAreaChart chartData={memoizedAuthorStats} />;
    }

    const chartCards = [
        { title: 'Comparison By Author', data: bookCountByAuthor },
        { title: 'Comparison By Category', data: bookCountByCategory },
        { title: 'Average Like Comparison of Authors', data: likedAvgByAuthor },
        { title: 'Average Like Comparison of Categories', data: likeAvgByCategory },
    ];

    return (
        <Container maxWidth="xl" sx={{ mt: { xs: 1, sm: 3 }, mb: 3, px: { xs: 1, sm: 2 } }}>
            <Grid container spacing={{ xs: 2, sm: 3 }}>
                {chartCards.map(({ title, data }) => (
                    <Grid item xs={12} lg={6} key={title} sx={{ minWidth: 0 }}>
                        <Paper
                            sx={{
                                p: { xs: 1.5, sm: 2 },
                                display: 'flex',
                                flexDirection: 'column',
                                minWidth: 0,
                                minHeight: { xs: 360, sm: 400 },
                                height: 'auto',
                            }}
                        >
                            <span style={{ marginBottom: 8, overflowWrap: 'anywhere' }}>{title}</span>
                            <ComparisonChart dataCounts={data ?? []} />
                        </Paper>
                    </Grid>
                ))}
            </Grid>
        </Container>
    )
}
