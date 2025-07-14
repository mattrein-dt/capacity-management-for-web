import React from 'react';
import { GaugeChart } from '@dynatrace/strato-components-preview/charts';

export const Gauge = ({value}) => {
    return (
        <GaugeChart value={value} height="250px">
            <GaugeChart.Label></GaugeChart.Label>
        </GaugeChart>
    );
};