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
        memoryUsage = avg(dt.host.memory.usage), 
        
        Traffic = avg(dt.host.cpu.load),
            filter:{
            dt.entity.host in [
                timeseries avg(dt.host.cpu.load), 
                by:{dt.entity.host}
                | fields dt.entity.host
                | dedup dt.entity.host
            ]        
            }, by:{dt.entity.host}},
        union: TRUE,
        interval: 5m
        | fieldsAdd Traffic.Median = arrayAvg(Traffic)
        | fieldsAdd Traffic.AvgLowerThanMedian = arrayAvg(iCollectArray(if(Traffic[] < Traffic.Median, Traffic[], else:null)))
        | fieldsAdd Traffic.AvgHigherThanMedian = arrayAvg(iCollectArray(if(Traffic[] > Traffic.Median, Traffic[], else:null)))
        | fieldsAdd Traffic.PercentChange = 100 * (Traffic.AvgHigherThanMedian - Traffic.AvgLowerThanMedian) / (Traffic.AvgLowerThanMedian)
        | fieldsAdd memoryUsage.Median = arrayAvg(memoryUsage)
        | fieldsAdd memoryUsage.AvgLowerThanMedian = arrayAvg(iCollectArray(if(memoryUsage[] < memoryUsage.Median, memoryUsage[], else: null)))
        | fieldsAdd memoryUsage.AvgHigherThanMedian = arrayAvg(iCollectArray(if(memoryUsage[] > memoryUsage.Median, memoryUsage[], else: null)))
        | fieldsAdd memoryUsage.PercentChange = 100 * (memoryUsage.AvgHigherThanMedian - memoryUsage.AvgLowerThanMedian) / (memoryUsage.AvgLowerThanMedian)
        | fieldsAdd ForecastedHighTrafficMem = memoryUsage.AvgHigherThanMedian*(1 + toDouble(${trafficChangePercent})*(memoryUsage.PercentChange/toDouble(Traffic.PercentChange))/100)
        | fields \`Host Name\` = concat("[",entityName(dt.entity.host),"](https://${tenantId}.apps.dynatrace.com/ui/apps/dynatrace.infraops/explorer/Hosts?perspective=Default#filtering=%22Host+name%22+%3D+",entityName(dt.entity.host),"+)"), \`Forecasted High Traffic Memory\` = arrayMax(array(0, arrayMin(array(ForecastedHighTrafficMem, 100)))), memoryUsage.AvgHigherThanMedian
        | fieldsAdd \`Memory Difference\` = \`Forecasted High Traffic Memory\` - memoryUsage.AvgHigherThanMedian
        | fieldsRemove memoryUsage.AvgHigherThanMedian
        | sort \`Forecasted High Traffic Memory\` desc
        | limit toLong(${topN})   

        
        | fields hostName = \`Host Name\`, value = toDouble(\`Forecasted High Traffic Memory\`), difference = toDouble(\`Memory Difference\`)
        `;
}


export const Memory = ({tenantId, topN, trafficChangePercent}) => {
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
                header: 'Forecasted High Traffic Memory',
                accessor: 'value',
                id: 'value',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
                thresholds: [
                    {
                        rules: [
                            {
                                accessor: 'value',
                                value: 0,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        backgroundColor: "#00D26A"
                    },
{
                        rules: [
                            {
                                accessor: 'value',
                                value: 80,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        backgroundColor: "#FCD53F"
                    },
{
                        rules: [
                            {
                                accessor: 'value',
                                value: 90,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        color: "#f0f0f5ff",
                        backgroundColor: "#F8312F"
                    },
                ]
            },
            {
                header: 'Memory Difference',
                accessor: 'difference',
                id: 'difference',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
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
                                value: 5,
                                comparator: 'greater-than-or-equal-to',
                            },
                        ],
                        backgroundColor: "#FCD53F"
                    },
                    {
                        rules: [
                            {
                                accessor: 'difference',
                                value: 10,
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

