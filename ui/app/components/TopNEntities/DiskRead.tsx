/* eslint-disable no-secrets/no-secrets */
import React, { useMemo } from "react";

import { DataTableV2, DataTableV2ColumnDef } from "@dynatrace/strato-components-preview/tables";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { useSegments } from "@dynatrace/strato-components-preview/filters";
import { units } from "@dynatrace-sdk/units";


const PERCENT_FORMATTER = { input: units.percentage.percent, output: units.percentage.percent, minimumFractionDigits: 2, maximumFractionDigits: 2, };
const TIME_FORMATTER = { input: units.time.millisecond, output: units.time.millisecond, minimumFractionDigits: 2, maximumFractionDigits: 2};


const QUERY = (tenantId, topN, trafficChangePercent, trafficLoadPercent)=> {
    return `      
        timeseries {
        diskRead = avg(dt.host.disk.read_time)
        , 
        Traffic = avg(dt.host.cpu.load),
            filter:{
            dt.entity.host in [
                timeseries avg(dt.host.cpu.load), 
                by:{dt.entity.host}
                | fields dt.entity.host
                | dedup dt.entity.host
            ]      
            }, by:{dt.entity.host}
        },
        union: TRUE,
        interval: 5m
        | fieldsAdd Traffic.Median = arrayAvg(Traffic)
        | fieldsAdd Traffic.AvgLowerThanMedian = arrayAvg(iCollectArray(if(Traffic[] < Traffic.Median, Traffic[], else:null)))
        | fieldsAdd Traffic.AvgHigherThanMedian = arrayAvg(iCollectArray(if(Traffic[] > Traffic.Median, Traffic[], else:null)))
        | fieldsAdd Traffic.PercentChange = 100 * (Traffic.AvgHigherThanMedian - Traffic.AvgLowerThanMedian) / (Traffic.AvgLowerThanMedian)
        | fieldsAdd diskRead.Median = arrayAvg(diskRead)
        | fieldsAdd diskRead.AvgLowerThanMedian = arrayAvg(iCollectArray(if(diskRead[] < diskRead.Median, diskRead[], else: null)))
        | fieldsAdd diskRead.AvgHigherThanMedian = arrayAvg(iCollectArray(if(diskRead[] > diskRead.Median, diskRead[], else: null)))
        | fieldsAdd diskRead.PercentChange = 100 * (diskRead.AvgHigherThanMedian - diskRead.AvgLowerThanMedian) / (diskRead.AvgLowerThanMedian)
        | fieldsAdd ForecastedLowTrafficDiskRead = diskRead.AvgLowerThanMedian*(1 + toDouble(${trafficChangePercent})*(diskRead.PercentChange/toDouble(${trafficLoadPercent}))/100)
        | fieldsAdd ForecastedAvgTrafficDiskRead = diskRead.Median*(1 + toDouble(${trafficChangePercent})*(diskRead.PercentChange/toDouble(${trafficLoadPercent}))/100)
        | fieldsAdd ForecastedHighTrafficDiskRead = diskRead.AvgHigherThanMedian*(1 + toDouble(${trafficChangePercent})*(diskRead.PercentChange/toDouble(${trafficLoadPercent}))/100)
        | fields \`Host Name\` = concat("[",entityName(dt.entity.host),"](https://","${tenantId}",".apps.dynatrace.com/ui/apps/dynatrace.infraops/explorer/Hosts?perspective=Default#filtering=%22Host+name%22+%3D+",entityName(dt.entity.host),"+)"), \`Current Disk Read Low\` = toDouble(diskRead.AvgLowerThanMedian), \`Current Disk Read Avg\` = toDouble(diskRead.Median), \`Current Disk Read High\` = toDouble(diskRead.AvgHigherThanMedian), \`Forecasted Low Disk Read\` = toDouble(arrayMax(array(0, arrayMin(array(ForecastedLowTrafficDiskRead, 100))))), \`Forecasted Avg Disk Read\` = toDouble(arrayMax(array(0, arrayMin(array(ForecastedAvgTrafficDiskRead, 100))))), \`Forecasted High Disk Read\` = toDouble(arrayMax(array(0, arrayMin(array(ForecastedHighTrafficDiskRead, 100)))))
        | fieldsAdd \`Disk Read Difference\` = 100*(\`Forecasted High Disk Read\` - \`Current Disk Read High\`)/\`Current Disk Read High\`
        | sort \`Forecasted High Disk Read\` desc
        | limit toLong(${topN})
        `;
}

const threshold0115 = (accessor) => {
    return [
                {
                    rules: [
                        {
                            accessor: accessor,
                            value: 0,
                            comparator: 'greater-than-or-equal-to',
                        },
                    ],
                    backgroundColor: "#00D26A"
                },
                {
                    rules: [
                        {
                            accessor: accessor,
                            value: 1,
                            comparator: 'greater-than-or-equal-to',
                        },
                    ],
                    backgroundColor: "#FCD53F"
                },
                {
                    rules: [
                        {
                            accessor: accessor,
                            value: 1.5,
                            comparator: 'greater-than-or-equal-to',
                        },
                    ],
                    color: "#f0f0f5ff",
                    backgroundColor: "#F8312F"
                },
            ]
        }

export const DiskRead = ({tenantId, timeframe, topN, trafficChangePercent, trafficLoadData}) => {
    const { segments } = useSegments();

    type ProcessedData = {hostName: string, value: number, difference: number};

    const columns = useMemo<DataTableV2ColumnDef<ProcessedData>[]>(
                    () => [
                        {
                            header: 'Host Name',
                            accessor: 'Host Name',
                            id: 'Host Name',
                            width: '2fr',
                            columnType: 'markdown'
                        },
                        {
                            header: 'Current Disk Read Low',
                            accessor: 'Current Disk Read Low',
                            id: 'Current Disk Read Low',
                            width: '1fr',
                            formatter: TIME_FORMATTER,
                            thresholds: threshold0115('Current Disk Read Low')
                        },
                        {
                            header: 'Current Disk Read Avg',
                            accessor: 'Current Disk Read Avg',
                            id: 'Current Disk Read Avg',
                            width: '1fr',
                            formatter: TIME_FORMATTER,
                            thresholds: threshold0115('Current Disk Read Avg')
                        },
                        {
                            header: 'Current Disk Read High',
                            accessor: 'Current Disk Read High',
                            id: 'Current Disk Read High',
                            width: '1fr',
                            formatter: TIME_FORMATTER,
                            thresholds: threshold0115('Current Disk Read High')
                        },
                        {
                            header: 'Forecasted Low Disk Read',
                            accessor: 'Forecasted Low Disk Read',
                            id: 'Forecasted Low Disk Read',
                            width: '1fr',
                            formatter: TIME_FORMATTER,
                            thresholds: threshold0115('Forecasted Low Disk Read')
                        },
                        {
                            header: 'Forecasted Avg Disk Read',
                            accessor: 'Forecasted Avg Disk Read',
                            id: 'Forecasted Avg Disk Read',
                            width: '1fr',
                            formatter: TIME_FORMATTER,
                            thresholds: threshold0115('Forecasted Avg Disk Read')
                        },
                        {
                            header: 'Forecasted High Disk Read',
                            accessor: 'Forecasted High Disk Read',
                            id: 'Forecasted High Disk Read',
                            width: '1fr',
                            formatter: TIME_FORMATTER,
                            thresholds: threshold0115('Forecasted High Disk Read')
                        }
                    ],
                    []
                );

                console.log(trafficLoadData.records)
    const { data, isLoading, error } = useDql({
        query: QUERY(tenantId, topN, trafficChangePercent, trafficLoadData.records[0].traffic[3]),
        filterSegments: segments,
        defaultTimeframeStart: timeframe.from.absoluteDate,
        defaultTimeframeEnd: timeframe.to.absoluteDate,
        timezone: 'America/Chicago'
    });

    const processedData: ProcessedData[] = useMemo(() => {
        if(!data?.records) { return [] }
        return data.records as ProcessedData[]
    }, [data])

    return (
        <DataTableV2 columns={columns} data={processedData} loading={isLoading} fullWidth style={{maxHeight: '15vh'}}></DataTableV2>
    )
}

