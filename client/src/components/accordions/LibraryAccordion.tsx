import { Accordion, AccordionDetails, AccordionSummary, Typography } from '@mui/material';
import { ExpandMore } from '@mui/icons-material';
import { AccordionData } from '../../interfaces/AccordionInterfaces';

interface AccordionInterface {
    expanded: string | false;
    handleChange: Function;
    accordions: AccordionData[];
}

export default function LibraryAccordion({ expanded, handleChange, accordions }: AccordionInterface) {
    const getAccordionDatas = (items: AccordionData[]) => {
        return items && items.map((accordion: AccordionData, index: number) => (
            <Accordion
                key={index}
                expanded={expanded === accordion.title}
                onChange={handleChange(accordion.title)}
                sx={{ width: '100%', minWidth: 0 }}
            >
                <AccordionSummary
                    expandIcon={<ExpandMore />}
                    aria-controls={`panel-${index}-content`}
                    id={`panel-${index}-header`}
                    sx={{
                        '& .MuiAccordionSummary-content': {
                            flexDirection: { xs: 'column', sm: 'row' },
                            gap: { xs: 0.5, sm: 2 },
                            alignItems: { xs: 'flex-start', sm: 'center' },
                            minWidth: 0,
                        },
                    }}
                >
                    <Typography
                        sx={{ width: { xs: '100%', sm: '33%' }, flexShrink: 0 }}
                        component="span"
                        variant="body2"
                    >
                        {accordion.title}
                    </Typography>
                    <Typography sx={{ color: 'text.secondary', minWidth: 0, overflowWrap: 'anywhere' }} component="span" variant="body2">
                        {accordion.info}
                    </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ minWidth: 0, overflowX: 'hidden', px: { xs: 1, sm: 2 } }}>
                    {accordion.data}
                </AccordionDetails>
            </Accordion>
        ));
    }

    return <>{getAccordionDatas(accordions)}</>;
}
