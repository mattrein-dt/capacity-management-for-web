import { Flex } from '@dynatrace/strato-components/layouts';
import React from 'react';
import { Forecast } from './Forecast';


export const Forecasts = () => {
    return (
        <Flex flexDirection="column" justifyContent="start" padding={24}>
            <Forecast />
            <Forecast />
            <Forecast />
            <Forecast />
            <Forecast />
            <Forecast />
        </Flex>
    );
}