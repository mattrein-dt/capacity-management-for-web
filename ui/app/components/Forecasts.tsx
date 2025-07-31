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
        </Flex>
    );
}