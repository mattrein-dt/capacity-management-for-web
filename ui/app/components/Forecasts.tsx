import { Flex } from '@dynatrace/strato-components/layouts';
import React from 'react';
import { Forecast } from './Forecast';


export const Forecasts = ({coreData}) => {
    return (
        <Flex flexDirection="column" justifyContent="start" padding={24}>
            <Forecast label="CPU Average Forecast" metric="cpu" coreData={coreData}/>
            <Forecast label="Memory Average Forecast" metric="memory" coreData={coreData}/>
            <Forecast label="Disk Read Latency Forecast" metric="diskRead" coreData={coreData}/>
            <Forecast label="Disk Write Latency Average Forecast" metric="diskWrite" coreData={coreData}/>
            <Forecast label="Disk Free Forecast" metric="diskFree" coreData={coreData}/>
        </Flex>
    );
}