import React, { useMemo } from "react";

import { Heading } from "@dynatrace/strato-components/typography";
import { DataTableV2, DataTableV2ColumnDef } from "@dynatrace/strato-components-preview/tables";



export const MetricsDetail = ({ data }: any) => {

    const currentData = [
        {
            metric: data.load.name,
            low: data.load.current.low,
            average: data.load.current.average,
            high: data.load.current.high,
            change: data.load.current.percentChange
        },
    ]
    for(let i = 0; i < data.metrics.length; i++) {
        currentData.push({
            metric: data.metrics[i].name,
            low: data.metrics[i].current.low,
            average: data.metrics[i].current.average,
            high: data.metrics[i].current.high,
            change: data.metrics[i].current.percentChange
        })
    }

    const columns = useMemo<DataTableV2ColumnDef<(typeof currentData)[number]>[]>(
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
            average: data.load.current.average,
            changeAmount: data.loadChange,
            changePercent: data.load.current.percentChange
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

    const forecastData: any[] = [];
    for(let i = 0; i < data.metrics.length; i++) {
        forecastData.push({
            metric: data.metrics[i].name,
            low: data.metrics[i].forecast.low,
            average: data.metrics[i].forecast.average,
            high: data.metrics[i].forecast.high,
            change: data.metrics[i].forecast.percentChange
        })
    }

//   const forecastData = [
//         {
//             metric: 'CPU',
//             low: coreData.cpuForecastedLow,
//             average: coreData.cpuForecasted,
//             high: coreData.cpuForecastedHigh,
//             change: coreData.cpuHighPercentChange
//         },
//         {
//             metric: 'Memory',
//             low: coreData.memoryForecastedLow,
//             average: coreData.memoryForecasted,
//             high: coreData.memoryForecastedHigh,
//             change: coreData.memoryHighPercentChange
//         },
//         {
//             metric: 'Disk Read',
//             low: coreData.diskReadForecastedLow,
//             average: coreData.diskReadForecasted,
//             high: coreData.diskReadForecastedHigh,
//             change: coreData.diskReadHighPercentChange
//         },
//         {
//             metric: 'Disk Write',
//             low: coreData.diskWriteForecastedLow,
//             average: coreData.diskWriteForecasted,
//             high: coreData.diskWriteForecastedHigh,
//             change: coreData.diskWriteHighPercentChange
//         },
//         {
//             metric: 'Disk Free',
//             low: coreData.diskFreeForecastedLow,
//             average: coreData.diskFreeMedian,
//             high: coreData.diskFreeForecastedHigh,
//             change: coreData.diskFreeHighPercentChange
//         },
//     ]

    return (
        <>
            <Heading level={3} style={{paddingTop: '20px'}}>Current</Heading>
            <DataTableV2 columns={columns} data={currentData} fullWidth style={{ height: 'auto', paddingBottom: '20px' }}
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