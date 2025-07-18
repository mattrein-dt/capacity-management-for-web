import React, { useMemo } from "react";

import { Heading } from "@dynatrace/strato-components/typography";
import { DataTableV2, DataTableV2ColumnDef } from "@dynatrace/strato-components-preview/tables";



export const MetricsDetail = ({ coreData }: any) => {


    const data = [
        {
            metric: 'Traffic',
            low: coreData.trafficLoadAvgLowerThanMedian,
            average: coreData.trafficLoadMedian,
            high: coreData.trafficLoadAvgHigherThanMedian,
            change: coreData.trafficLoadPercentChange
        },
        {
            metric: 'CPU',
            low: coreData.cpuLower,
            average: coreData.cpuMedian,
            high: coreData.cpuHigher,
            change: coreData.cpuPercentChange
        },
        {
            metric: 'Memory',
            low: coreData.memoryLower,
            average: coreData.memoryMedian,
            high: coreData.memoryHigher,
            change: coreData.memoryPercentChange
        },
        {
            metric: 'Disk Read',
            low: coreData.diskReadLower,
            average: coreData.diskReadMedian,
            high: coreData.diskReadHigher,
            change: coreData.diskReadPercentChange
        },
        {
            metric: 'Disk Write',
            low: coreData.diskWriteLower,
            average: coreData.diskWriteMedian,
            high: coreData.diskWriteHigher,
            change: coreData.diskWritePercentChange
        },
        {
            metric: 'Disk Free',
            low: coreData.diskFreeLower,
            average: coreData.diskFreeMedian,
            high: coreData.diskFreeHigher,
            change: coreData.diskFreePercentChange
        },
    ]

    const columns = useMemo<DataTableV2ColumnDef<(typeof data)[number]>[]>(
        () => [
            {
                header: 'Metric',
                accessor: 'metric',
                id: 'metric',
                width: '1.5fr',
            },
            {
                header: 'Low',
                accessor: 'low',
                id: 'low',
                width: '1fr',
            },
            {
                header: 'Avg.',
                accessor: 'average',
                id: 'average',
                width: '1fr',
            },
            {
                header: 'High',
                accessor: 'high',
                id: 'high',
                width: '1fr',
            },
            {
                header: 'Change',
                accessor: 'change',
                id: 'change',
                width: '1fr',
            },
        ],
        []
    );

    const trafficData = [
        {
            average: coreData.trafficLoadMedian,
            changeAmount: coreData.trafficChange,
            changePercent: coreData.trafficLoadPercentChange
        },
    ]

    const trafficChangeColumns = useMemo<DataTableV2ColumnDef<(typeof trafficData)[number]>[]>(
        () => [
            {
                header: 'Traffic Average',
                accessor: 'average',
                id: 'average',
                width: '1fr',
            },
            {
                header: 'Traffic Change',
                accessor: 'changeAmount',
                id: 'changeAmount',
                width: '1fr',
            },
            {
                header: 'Traffic Change',
                accessor: 'changePercent',
                id: 'changePercent',
                width: '1fr',
            }
        ],
        []
    );


  const forecastData = [
        {
            metric: 'CPU',
            low: coreData.cpuForecastedLow,
            average: coreData.cpuForecasted,
            high: coreData.cpuForecastedHigh,
            change: coreData.cpuHighPercentChange
        },
        {
            metric: 'Memory',
            low: coreData.memoryForecastedLow,
            average: coreData.memoryForecasted,
            high: coreData.memoryForecastedHigh,
            change: coreData.memoryHighPercentChange
        },
        {
            metric: 'Disk Read',
            low: coreData.diskReadForecastedLow,
            average: coreData.diskReadForecasted,
            high: coreData.diskReadForecastedHigh,
            change: coreData.diskReadHighPercentChange
        },
        {
            metric: 'Disk Write',
            low: coreData.diskWriteForecastedLow,
            average: coreData.diskWriteForecasted,
            high: coreData.diskWriteForecastedHigh,
            change: coreData.diskWriteHighPercentChange
        },
        {
            metric: 'Disk Free',
            low: coreData.diskFreeForecastedLow,
            average: coreData.diskFreeMedian,
            high: coreData.diskFreeForecastedHigh,
            change: coreData.diskFreeHighPercentChange
        },
    ]

    return (
        <>
            <Heading level={3} style={{paddingTop: '20px'}}>Current</Heading>
            <DataTableV2 columns={columns} data={data} fullWidth style={{ height: 'auto', paddingBottom: '20px' }}
                variant={{
                    rowDensity: 'comfortable',
                    rowSeparation: 'zebraStripes',
                    verticalDividers: true,
                    contained: true,
                }}
            />
            <Heading level={3}>Forecast</Heading>
            <DataTableV2 columns={trafficChangeColumns} data={trafficData} fullWidth style={{ height: 'auto', paddingBottom: '20px' }}               
                variant={{
                    rowDensity: 'comfortable',
                    rowSeparation: 'zebraStripes',
                    verticalDividers: true,
                    contained: true,
                }}
            />
            <DataTableV2 columns={columns} data={forecastData} fullWidth
                variant={{
                    rowDensity: 'comfortable',
                    rowSeparation: 'zebraStripes',
                    verticalDividers: true,
                    contained: true,
                }}
            />
        </>
    )
}