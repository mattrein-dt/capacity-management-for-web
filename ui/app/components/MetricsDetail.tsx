import React, { useMemo } from "react";

import { Heading } from "@dynatrace/strato-components/typography";
import { DataTableV2, DataTableV2ColumnDef } from "@dynatrace/strato-components-preview/tables";
import { units } from "@dynatrace-sdk/units";
import Colors from "@dynatrace/strato-design-tokens/colors";


const PERCENT_FORMATTER = { input: units.percentage.percent, output: units.percentage.percent, minimumFractionDigits: 2, maximumFractionDigits: 2, };
const TIME_FORMATTER = { input: units.time.millisecond, output: units.time.millisecond, minimumFractionDigits: 2, maximumFractionDigits: 2, };

function formatNumber(num) {
  if (typeof num !== 'number') return 'Invalid input';

  // Limit to 3 digits before decimal and 2 digits after
  const formatted = num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: false
  });

  // Truncate if more than 3 digits before decimal
  const [intPart, decPart] = formatted.split('.');
  const trimmedInt = intPart.length > 5 ? intPart.slice(-5) : intPart;

  return `${trimmedInt}.${decPart}`;
}


export const MetricsDetail = ({ data }: any) => {

    const currentData = [
        {
            metric: data.load.name,
            lowFormatted: formatNumber(data.load.current.low * 100),
            low: data.load.current.low * 100,
            averageFormatted: formatNumber(data.load.current.average * 100),
            average: data.load.current.average * 100,
            highFormatted: formatNumber(data.load.current.high * 100),
            high: data.load.current.high * 100,
            changeFormatted: formatNumber(data.load.current.percentChange),
            change: data.load.current.percentChange
        },
    ]
    for(let i = 0; i < data.metrics.length; i++) {
        currentData.push({
            metric: data.metrics[i].name,
            lowFormatted: formatNumber(data.metrics[i].current.low),
            low: data.metrics[i].current.low,
            averageFormatted: formatNumber(data.metrics[i].current.average),
            average: data.metrics[i].current.average,
            highFormatted: formatNumber(data.metrics[i].current.high),
            high: data.metrics[i].current.high,
            changeFormatted: formatNumber(data.metrics[i].current.percentChange),
            change: data.metrics[i].current.percentChange
        })
    }

    const thresholds8090 = (accessor) => {
        return [
                    {
                        rules: [
                            {
                                accessor: accessor,
                                value: 80,
                                comparator: 'less-than-or-equal-to',
                            },
                        ],
                        color: "#006e37ff"
                    },
{
                        rules: [
                            {
                                accessor: accessor,
                                value: 80,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        color: "#d5b01cff"
                    },
{
                        rules: [
                            {
                                accessor: accessor,
                                value:90,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        color: "#F8312F"
                    },
                ]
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
                accessor: 'lowFormatted',
                id: 'low',
                width: '1fr',
                thresholds: thresholds8090('low')
            },
            {
                header: 'Avg.',
                accessor: 'averageFormatted',
                id: 'average',
                width: '1fr',
                thresholds: thresholds8090('average')
            },
            {
                header: 'High',
                accessor: 'highFormatted',
                id: 'high',
                width: '1fr',
                thresholds: thresholds8090('high')

            },
            {
                header: 'Change',
                accessor: 'changeFormatted',
                id: 'change',
                width: '1fr',
                thresholds: [
                    {
                        rules: [
                            {
                                accessor: 'change',
                                value: 0,
                                comparator: 'less-than-or-equal-to',
                            },
                        ],
                        color: "#006e37ff"
                    },
{
                        rules: [
                            {
                                accessor: 'change',
                                value: 0,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        color: "#d5b01cff"
                    },
{
                        rules: [
                            {
                                accessor: 'change',
                                value: 5,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        color: "#F8312F"
                    },
                ]
            },
        ],
        []
    );

    const trafficData = [
        {
            average: formatNumber(data.load.current.average),
            changePercent: formatNumber(data.percentChange)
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
                accessor: 'changePercent',
                id: 'changePercent',
                width: '1fr',
                formatter: { input: units.percentage.percent, output: units.percentage.percent, minimumFractionDigits: 0, maximumFractionDigits: 0}
            }
        ],
        []
    );

    const forecastData: any[] = [];
    for(let i = 0; i < data.metrics.length; i++) {
        forecastData.push({
            metric: data.metrics[i].name,
            lowFormatted: formatNumber(data.metrics[i].forecast.low),
            low: data.metrics[i].forecast.low,
            averageFormatted: formatNumber(data.metrics[i].forecast.average),
            average: data.metrics[i].forecast.average,
            highFormatted: formatNumber(data.metrics[i].forecast.high),
            high: data.metrics[i].forecast.high,
            changeFormatted: formatNumber(data.metrics[i].forecast.percentChange),
            change: data.metrics[i].forecast.percentChange,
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