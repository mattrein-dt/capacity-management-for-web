/* eslint-disable no-secrets/no-secrets */
import React, { useMemo } from "react";

import { DataTableV2, DataTableV2ColumnDef } from "@dynatrace/strato-components-preview/tables";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { useSegments } from "@dynatrace/strato-components-preview/filters";
import { units } from "@dynatrace-sdk/units";


const PERCENT_FORMATTER = { input: units.percentage.percent, output: units.percentage.percent, minimumFractionDigits: 2, maximumFractionDigits: 2, };
const TIME_FORMATTER = { input: units.time.millisecond, output: units.time.millisecond, minimumFractionDigits: 2, maximumFractionDigits: 2};


const QUERY = (tenantId, topN, trafficChangePercent)=> {
    return `
        timeseries {
        diskRead = avg(dt.host.disk.read_time), 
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
        | fieldsAdd ForecastedDiskRead = diskRead.AvgHigherThanMedian*(1 + toDouble(${trafficChangePercent})*(diskRead.PercentChange/toDouble(Traffic.PercentChange))/100)
        | fields \`Host Name\` = concat("[",entityName(dt.entity.host),"](https://${tenantId}.apps.dynatrace.com/ui/apps/dynatrace.infraops/explorer/Hosts?perspective=Default#filtering=%22Host+name%22+%3D+",entityName(dt.entity.host),"+)"), \`Forecasted Disk Read Time\` = ForecastedDiskRead, diskRead.AvgHigherThanMedian
        | fieldsAdd \`Disk Read Difference\` = \`Forecasted Disk Read Time\` - diskRead.AvgHigherThanMedian
        | filterOut isNull(\`Forecasted Disk Read Time\`) or \`Forecasted Disk Read Time\` == toDouble("NaN")
        | fieldsRemove diskRead.AvgHigherThanMedian
        | sort \`Forecasted Disk Read Time\` desc
        | limit toLong(${topN})

        
        | fields hostName = \`Host Name\`, value = \`Forecasted Disk Read Time\`, difference = \`Disk Read Difference\`
        `;
}


export const DiskRead = ({tenantId, topN, trafficChangePercent}) => {
    const { segments } = useSegments();

    type ProcessedData = {hostName: string, value: number, difference: number};

    const columns = useMemo<DataTableV2ColumnDef<ProcessedData>[]>(
        () => [
            {
                header: 'Host Name',
                accessor: 'hostName',
                id: 'hostName',
                width: '2fr',
                columnType: 'markdown'
            },
            {
                header: 'Forecasted Disk Read Time',
                accessor: 'value',
                id: 'value',
                width: '1fr',
                formatter: TIME_FORMATTER
            },
            {
                header: 'Disk Read Difference',
                accessor: 'difference',
                id: 'difference',
                width: '1fr',
                formatter: TIME_FORMATTER
            }
        ],
        []
    );


    const {data, isLoading, error} = useDql({query: QUERY(tenantId, topN, trafficChangePercent), filterSegments: segments});

    const processedData: ProcessedData[] = useMemo(() => {
        if(!data?.records) { return [] }
        return data.records as ProcessedData[]
    }, [data])

    return (
        <DataTableV2 columns={columns} data={processedData} loading={isLoading} fullWidth style={{maxHeight: '15vh'}}></DataTableV2>
    )
}

