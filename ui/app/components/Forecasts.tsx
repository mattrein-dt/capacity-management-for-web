import { Flex } from '@dynatrace/strato-components/layouts';
import React from 'react';
import { Forecast } from './Forecast';


export const Forecasts = ({data}) => {
    return (
        <Flex flexDirection="column" justifyContent="start" padding={24}>
            {data.metrics.map((metric) => {
                return (
                    <Forecast key={metric.name} label={`${metric.name} Forecast`} data={metric}/>
                )

            })}
            {/* <Forecast label="CPU Forecast" metric="cpu" coreData={coreData} max={100}/>
            <Forecast label="Memory Forecast" metric="memory" coreData={coreData} max={100}/>
            <Forecast label="Disk Read Latency Forecast" metric="diskRead" coreData={coreData} max={2} thresholds={[0,1,1.5,2]}/>
            <Forecast label="Disk Write Latency Forecast" metric="diskWrite" coreData={coreData} max={11} thresholds={[0,2,4,11]}/>
            <Forecast label="Disk Free Forecast" metric="diskFree" coreData={coreData} max={100}/> */}
        </Flex>
    );
}