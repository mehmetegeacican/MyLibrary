import { Tab, Tabs } from "@mui/material";
import { TabInterface } from "../../interfaces/TabInterfaces";

interface TabProps {
    tabElements: TabInterface[];
    tabValue: number;
    setTabValue: Function;
}

export default function Tabbar({ tabElements, tabValue, setTabValue }: TabProps) {
    return (
        <Tabs
            value={tabValue}
            onChange={(_: React.SyntheticEvent, newValue: number) => setTabValue(newValue)}
            centered
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            sx={{
                width: '100%',
                '& .MuiTabs-flexContainer': { justifyContent: 'center' },
            }}
        >
            {tabElements.map((tab: any, index: number) => (
                <Tab key={index} value={index} icon={tab.icon} label={tab.label} />
            ))}
        </Tabs>
    )
}
