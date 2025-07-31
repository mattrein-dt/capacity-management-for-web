/* eslint-disable no-secrets/no-secrets */
import React, { useMemo } from "react";

import { DataTableV2, DataTableV2ColumnDef } from "@dynatrace/strato-components-preview/tables";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { useSegments } from "@dynatrace/strato-components-preview/filters";
import { units } from "@dynatrace-sdk/units";
import { CORE_METRIC } from "ui/app/queries";


const PERCENT_FORMATTER = { input: units.percentage.percent, output: units.percentage.percent, minimumFractionDigits: 2, maximumFractionDigits: 2, };
const TIME_FORMATTER = { input: units.time.millisecond, output: units.time.millisecond, minimumFractionDigits: 2, maximumFractionDigits: 2, };

const QUERY = (tenantId, topN, trafficChangePercent)=> {
    return `
        timeseries {
        diskFree = avg(dt.host.disk.used.percent)
        
        , 
        Traffic = avg(${CORE_METRIC}),
            filter:{
            dt.entity.host in [
                timeseries avg(${CORE_METRIC}), 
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
        | fieldsAdd diskFree.Median = arrayAvg(diskFree)
        | fieldsAdd diskFree.AvgLowerThanMedian = arrayAvg(iCollectArray(if(diskFree[] < diskFree.Median, diskFree[], else: null)))
        | fieldsAdd diskFree.AvgHigherThanMedian = arrayAvg(iCollectArray(if(diskFree[] > diskFree.Median, diskFree[], else: null)))
        | fieldsAdd diskFree.PercentChange = 100 * (diskFree.AvgHigherThanMedian - diskFree.AvgLowerThanMedian) / (diskFree.AvgLowerThanMedian)
        | fieldsAdd ForecastedLowTrafficDiskFree = diskFree.AvgLowerThanMedian*(1 + toDouble(${trafficChangePercent})*(diskFree.PercentChange/Traffic.PercentChange)/100)
        | fieldsAdd ForecastedAvgTrafficDiskFree = diskFree.Median*(1 + toDouble(${trafficChangePercent})*(diskFree.PercentChange/Traffic.PercentChange)/100)
        | fieldsAdd ForecastedHighTrafficDiskFree = diskFree.AvgHigherThanMedian*(1 + toDouble(${trafficChangePercent})*(diskFree.PercentChange/Traffic.PercentChange)/100)
        | fields \`Host Name\` = concat("[",entityName(dt.entity.host),"](https://","${tenantId}",".apps.dynatrace.com/ui/apps/dynatrace.infraops/explorer/Hosts?perspective=Default#filtering=%22Host+name%22+%3D+",entityName(dt.entity.host),"+)"), \`Current Disk Free Low\` = diskFree.AvgLowerThanMedian, \`Current Disk Free Avg\` = diskFree.Median, \`Current Disk Free High\` = diskFree.AvgHigherThanMedian, \`Forecasted Low Disk Free\` = arrayMax(array(0, arrayMin(array(ForecastedLowTrafficDiskFree, 100)))), \`Forecasted Avg Disk Free\` = arrayMax(array(0, arrayMin(array(ForecastedAvgTrafficDiskFree, 100)))), \`Forecasted High Disk Free\` = arrayMax(array(0, arrayMin(array(ForecastedHighTrafficDiskFree, 100))))
        | fieldsAdd \`Disk Free Difference\` = 100*(\`Forecasted High Disk Free\` - \`Current Disk Free High\`)/\`Current Disk Free High\`
        | sort \`Forecasted High Disk Free\` desc
        | limit toLong(${topN})
        `;
}


const threshold8090 = (accessor) => {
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
                            value: 80,
                            comparator: 'greater-than-or-equal-to',
                        },
                    ],
                    backgroundColor: "#FCD53F"
                },
                {
                    rules: [
                        {
                            accessor: accessor,
                            value: 90,
                            comparator: 'greater-than-or-equal-to',
                        },
                    ],
                    color: "#f0f0f5ff",
                    backgroundColor: "#F8312F"
                },
            ]
        }

export const DiskFree = ({tenantId, timeframe, topN, trafficChangePercent}) => {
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
                        header: 'Current Disk Free Low',
                        accessor: 'Current Disk Free Low',
                        id: 'Current Disk Free Low',
                        width: '1fr',
                        formatter: PERCENT_FORMATTER,
                        thresholds: threshold8090('Current Disk Free Low')
                    },
                    {
                        header: 'Current Disk Free Avg',
                        accessor: 'Current Disk Free Avg',
                        id: 'Current Disk Free Avg',
                        width: '1fr',
                        formatter: PERCENT_FORMATTER,
                        thresholds: threshold8090('Current Disk Free Avg')
                    },
                    {
                        header: 'Current Disk Free High',
                        accessor: 'Current Disk Free High',
                        id: 'Current Disk Free High',
                        width: '1fr',
                        formatter: PERCENT_FORMATTER,
                        thresholds: threshold8090('Current Disk Free High')
                    },
                    {
                        header: 'Forecasted Low Disk Free',
                        accessor: 'Forecasted Low Disk Free',
                        id: 'Forecasted Low Disk Free',
                        width: '1fr',
                        formatter: PERCENT_FORMATTER,
                        thresholds: threshold8090('Forecasted Low Disk Free')
                    },
                    {
                        header: 'Forecasted Avg Disk Free',
                        accessor: 'Forecasted Avg Disk Free',
                        id: 'Forecasted Avg Disk Free',
                        width: '1fr',
                        formatter: PERCENT_FORMATTER,
                        thresholds: threshold8090('Forecasted Avg Disk Free')
                    },
                    {
                        header: 'Forecasted High Disk Free',
                        accessor: 'Forecasted High Disk Free',
                        id: 'Forecasted High Disk Free',
                        width: '1fr',
                        formatter: PERCENT_FORMATTER,
                        thresholds: threshold8090('Forecasted High Disk Free')
                    }
                ],
                []
            );


    const { data, isLoading, error } = useDql({
        query: QUERY(tenantId, topN, trafficChangePercent),
        filterSegments: segments,
        defaultTimeframeStart: timeframe.from.absoluteDate,
        defaultTimeframeEnd: timeframe.to.absoluteDate,
        // timezone: 'America/Chicago'
    });

    const processedData: ProcessedData[] = useMemo(() => {
        if(!data?.records) { return [] }
        return data.records as ProcessedData[]
    }, [data])

    return (
        <DataTableV2 columns={columns} data={processedData} loading={isLoading} fullWidth style={{maxHeight: '15vh'}}></DataTableV2>
    )
}

