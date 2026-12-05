import { useMemo, useState } from 'react'
import { useLibraryDataContext } from '../../hooks/contextHooks';
import { Box, FormControl, IconButton, MenuItem, Select, SelectChangeEvent, Tooltip } from '@mui/material';
import BarChart from '../../data/charts/BarChart';
import DougnutChart from '../../data/charts/DougnutChart';
import PolarAreaChart from '../../data/charts/PolarAreaChart';
import FilterListIcon from '@mui/icons-material/FilterList';
import { isAvgLikedByAuthorStat, isAvgLikedByCategoryStat, isBookByAuthorStat, isBookByCategoryrStat } from '../../data/charts/chartDataCheck';
import { FilterModal } from '../modals';

interface IChartData {
    dataCounts: any
}

export default function ComparisonChart({ dataCounts }: IChartData) {
    const [menu, setMenu] = useState<string>('Most Frequent');
    const [freq, setFreq] = useState<number>(10);
    const [graphType, setGraphType] = useState<string>("Bar");
    const [openFilter, setOpenFilter] = useState<boolean>(false);
    const [filterChips, setFilterChips] = useState<string[]>([]);
    const { authors, categories } = useLibraryDataContext();

    const MenuSelect = () => {
        const handleChange = (event: SelectChangeEvent) => setMenu(event.target.value as string);
        return (
            <FormControl size="small" sx={{ minWidth: { xs: 0, sm: 80 }, flex: { xs: '1 1 125px', sm: '0 1 auto' } }}>
                <Select id="authorMenuSelect" value={menu} onChange={handleChange}>
                    <MenuItem value="Most Frequent">Most Frequent</MenuItem>
                    <MenuItem value="Least Frequent">Least Frequent</MenuItem>
                </Select>
            </FormControl>
        )
    };

    const FreqSelect = () => {
        const handleChangeFreq = (event: SelectChangeEvent) => setFreq(parseInt(event.target.value));
        return (
            <FormControl size="small" sx={{ minWidth: { xs: 0, sm: 80 }, flex: { xs: '1 1 65px', sm: '0 1 auto' } }}>
                <Select id="frequencySelect" value={freq.toString()} onChange={handleChangeFreq}>
                    {[5, 10, 15, 20, 25].map((number) => <MenuItem key={number} value={number.toString()}>{number}</MenuItem>)}
                </Select>
            </FormControl>
        )
    };

    const GraphTypeSelect = () => {
        const handleChangeGraph = (event: SelectChangeEvent) => setGraphType(event.target.value as string);
        return (
            <FormControl size="small" sx={{ minWidth: { xs: 0, sm: 80 }, flex: { xs: '1 1 125px', sm: '0 1 auto' } }}>
                <Select id="graphTypeSelect" value={graphType} onChange={handleChangeGraph}>
                    <MenuItem value="Bar">Bar Graph</MenuItem>
                    <MenuItem value="Dougnut">Doughnut Chart</MenuItem>
                    <MenuItem value="Polar Area">Polar Area</MenuItem>
                </Select>
            </FormControl>
        )
    };

    const DataGraph = () => {
        if (graphType === 'Bar') return <BarChart chartData={memoizedStats} />;
        if (graphType === 'Dougnut') return <DougnutChart chartData={memoizedStats} />;
        return <PolarAreaChart chartData={memoizedStats} />;
    }

    const memoizedStats = useMemo(() => {
        if (!Array.isArray(dataCounts)) return [];
        if (dataCounts.length > 0 && isBookByAuthorStat(dataCounts[0])) {
            if (filterChips.length > 0) return dataCounts.filter((res: any) => filterChips.includes('Name-' + res.author_name));
            if (menu === "Most Frequent") return dataCounts.slice(0, freq) || [];
            return dataCounts.slice(-freq) || [];
        }
        if (dataCounts.length > 0 && isBookByCategoryrStat(dataCounts[0])) {
            if (filterChips.length > 0) return dataCounts.filter((res: any) => filterChips.includes('Name-' + res.category_name));
            if (menu === "Most Frequent" || menu === "Least Frequent") return menu === "Most Frequent" ? dataCounts.slice(0, freq) || [] : dataCounts.slice(-freq) || [];
        }
        if (dataCounts.length > 0 && isAvgLikedByAuthorStat(dataCounts[0])) {
            const updatedDataCounts = dataCounts.filter((data: any) => data.avg_liked);
            if (filterChips.length > 0) return updatedDataCounts.filter((res: any) => filterChips.includes('Name-' + res.author_name));
            return menu === "Most Frequent" ? updatedDataCounts.slice(0, freq) || [] : updatedDataCounts.slice(-freq) || [];
        }
        if (dataCounts.length > 0 && isAvgLikedByCategoryStat(dataCounts[0])) {
            const updatedDataCounts = dataCounts.filter((data: any) => data.avg_liked);
            if (filterChips.length > 0) return updatedDataCounts.filter((res: any) => filterChips.includes('Name-' + res.category_name));
            return menu === "Most Frequent" ? updatedDataCounts.slice(0, freq) || [] : updatedDataCounts.slice(-freq) || [];
        }
        return [];
    }, [dataCounts, menu, freq, filterChips]);

    const memoizedExampleData = useMemo(() => {
        switch (memoizedStats[0]) {
            case isBookByAuthorStat(memoizedStats[0]): return authors[0];
            case isBookByCategoryrStat(memoizedStats[0]): return categories[0];
            default: return authors[0];
        }
    }, [memoizedStats]);

    return (
        <>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: { xs: 'stretch', sm: 'flex-end' },
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: { xs: 0.75, sm: 1 },
                    mb: 1,
                    width: '100%',
                    minWidth: 0,
                    '& .MuiFormControl-root': { m: 0 },
                }}
            >
                <GraphTypeSelect />
                <MenuSelect />
                {(menu === 'Most Frequent' || menu === 'Least Frequent') && <FreqSelect />}
                <Tooltip title="Manual Selection" arrow placement="top-start">
                    <IconButton aria-label="manual selection filter" onClick={() => setOpenFilter(true)} sx={{ flexShrink: 0 }}>
                        <FilterListIcon />
                    </IconButton>
                </Tooltip>
            </Box>
            <Box sx={{ width: '100%', minWidth: 0, flex: 1 }}>
                <DataGraph />
            </Box>
            <FilterModal open={openFilter} handleClose={() => setOpenFilter(false)} exampleData={memoizedExampleData} setFilterChips={setFilterChips} />
        </>
    )
}
