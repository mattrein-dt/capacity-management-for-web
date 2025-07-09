import React from 'react';
import { GaugeChart } from '@dynatrace/strato-components-preview/charts';

export const Gauge = () => {
    return (
        <GaugeChart value={20} height="250px">
            <GaugeChart.Label></GaugeChart.Label>
        </GaugeChart>
    );
};