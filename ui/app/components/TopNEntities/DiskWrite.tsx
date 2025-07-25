/* eslint-disable no-secrets/no-secrets */
import React, { useMemo } from "react";

import { DataTableV2, DataTableV2ColumnDef } from "@dynatrace/strato-components-preview/tables";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { useSegments } from "@dynatrace/strato-components-preview/filters";
import { units } from "@dynatrace-sdk/units";


const PERCENT_FORMATTER = { input: units.percentage.percent, output: units.percentage.percent, minimumFractionDigits: 2, maximumFractionDigits: 2, };
const TIME_FORMATTER = { input: units.time.millisecond, output: units.time.millisecond, minimumFractionDigits: 2, maximumFractionDigits: 2, };

const QUERY = (tenantId, topN, trafficChangePercent)=> {
    return `
        timeseries {
        diskWrite = avg(dt.host.disk.write_time)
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
        | fieldsAdd diskWrite.Median = arrayAvg(diskWrite)
        | fieldsAdd diskWrite.AvgLowerThanMedian = arrayAvg(iCollectArray(if(diskWrite[] < diskWrite.Median, diskWrite[], else: null)))
        | fieldsAdd diskWrite.AvgHigherThanMedian = arrayAvg(iCollectArray(if(diskWrite[] > diskWrite.Median, diskWrite[], else: null)))
        | fieldsAdd diskWrite.PercentChange = 100 * (diskWrite.AvgHigherThanMedian - diskWrite.AvgLowerThanMedian) / (diskWrite.AvgLowerThanMedian)
        | fieldsAdd ForecastedDiskWrite = diskWrite.AvgHigherThanMedian*(1 + toDouble(${trafficChangePercent})*(diskWrite.PercentChange/toDouble(Traffic.PercentChange))/100)
        | fields \`Host Name\` = concat("[",entityName(dt.entity.host),"](https://${tenantId}.apps.dynatrace.com/ui/apps/dynatrace.infraops/explorer/Hosts?perspective=Default#filtering=%22Host+name%22+%3D+",entityName(dt.entity.host),"+)"), \`Forecasted Disk Write Time\` = ForecastedDiskWrite, diskWrite.AvgHigherThanMedian
        | fieldsAdd \`Disk Write Difference\` = \`Forecasted Disk Write Time\` - diskWrite.AvgHigherThanMedian
        | fieldsRemove diskWrite.AvgHigherThanMedian
        | sort \`Forecasted Disk Write Time\` desc
        | filter isNotNull(\`Forecasted Disk Write Time\`) and \`Forecasted Disk Write Time\` != toDouble("NaN")
        | limit toLong(${topN})

        
        | fields hostName = \`Host Name\`, value = toDouble(\`Forecasted Disk Write Time\`), difference = toDouble(\`Disk Write Difference\`)
        `;
}


export const DiskWrite = ({tenantId, topN, trafficChangePercent}) => {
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
                header: 'Forecasted Disk Write Time',
                accessor: 'value',
                id: 'value',
                width: '1fr',
                formatter: TIME_FORMATTER,
                thresholds: [
                    {
                        rules: [
                            {
                                accessor: 'value',
                                value: 1,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        backgroundColor: "#00D26A"
                    },
{
                        rules: [
                            {
                                accessor: 'value',
                                value: 1,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        backgroundColor: "#FCD53F"
                    },
{
                        rules: [
                            {
                                accessor: 'value',
                                value: 1.5,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        color: "#f0f0f5ff",
                        backgroundColor: "#F8312F"
                    },
                ]
            },
            {
                header: 'Disk Write Difference',
                accessor: 'difference',
                id: 'difference',
                width: '1fr',
                formatter: TIME_FORMATTER,
                thresholds: [
                    {
                        rules: [
                            {
                                accessor: 'difference',
                                value: 0,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        backgroundColor: "#00D26A"
                    },
                    {
                        rules: [
                            {
                                accessor: 'difference',
                                value: 0.5,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        backgroundColor: "#FCD53F"
                    },
                    {
                        rules: [
                            {
                                accessor: 'difference',
                                value: 1,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        color: "#f0f0f5ff",
                        backgroundColor: "#F8312F"
                    },
                ]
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

