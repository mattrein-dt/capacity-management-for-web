/* eslint-disable no-secrets/no-secrets */
import React, { useMemo } from "react";

import { DataTableV2, DataTableV2ColumnDef } from "@dynatrace/strato-components-preview/tables";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { useSegments } from "@dynatrace/strato-components-preview/filters";
import { units } from "@dynatrace-sdk/units";
import { CORE_METRIC } from "ui/app/queries";


const TIME_FORMATTER = { input: units.time.millisecond, output: units.time.millisecond, minimumFractionDigits: 2, maximumFractionDigits: 2, };

const QUERY = (tenantId, topN, trafficChangePercent, trafficLoadPercent)=> {
    return `
        timeseries {
        diskWrite = avg(dt.host.disk.write_time)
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
        | fieldsAdd diskWrite.Median = arrayAvg(diskWrite)
        | fieldsAdd diskWrite.AvgLowerThanMedian = arrayAvg(iCollectArray(if(diskWrite[] < diskWrite.Median, diskWrite[], else: null)))
        | fieldsAdd diskWrite.AvgHigherThanMedian = arrayAvg(iCollectArray(if(diskWrite[] > diskWrite.Median, diskWrite[], else: null)))
        | fieldsAdd diskWrite.PercentChange = 100 * (diskWrite.AvgHigherThanMedian - diskWrite.AvgLowerThanMedian) / (diskWrite.AvgLowerThanMedian)
        | fieldsAdd ForecastedLowTrafficDiskWrite = diskWrite.AvgLowerThanMedian*(1 + toDouble(${trafficChangePercent})*(diskWrite.PercentChange/toDouble(${trafficLoadPercent}))/100)
        | fieldsAdd ForecastedAvgTrafficDiskWrite = diskWrite.Median*(1 + toDouble(${trafficChangePercent})*(diskWrite.PercentChange/toDouble(${trafficLoadPercent}))/100)
        | fieldsAdd ForecastedHighTrafficDiskWrite = diskWrite.AvgHigherThanMedian*(1 + toDouble(${trafficChangePercent})*(diskWrite.PercentChange/toDouble(${trafficLoadPercent}))/100)
        | fields \`Host Name\` = concat("[",entityName(dt.entity.host),"](https://","${tenantId}",".apps.dynatrace.com/ui/apps/dynatrace.infraops/explorer/Hosts?perspective=Default#filtering=%22Host+name%22+%3D+",entityName(dt.entity.host),"+)"), \`Current Disk Write Low\` = toDouble(diskWrite.AvgLowerThanMedian), \`Current Disk Write Avg\` = toDouble(diskWrite.Median), \`Current Disk Write High\` = toDouble(diskWrite.AvgHigherThanMedian), \`Forecasted Low Disk Write\` = toDouble(arrayMax(array(0, arrayMin(array(ForecastedLowTrafficDiskWrite, 100))))), \`Forecasted Avg Disk Write\` = toDouble(arrayMax(array(0, arrayMin(array(ForecastedAvgTrafficDiskWrite, 100))))), \`Forecasted High Disk Write\` = toDouble(arrayMax(array(0, arrayMin(array(ForecastedHighTrafficDiskWrite, 100)))))
            , entityHost = entityName(dt.entity.host), entityId = dt.entity.host
        | fieldsAdd \`Disk Write Difference\` = 100*(\`Forecasted High Disk Write\` - \`Current Disk Write High\`)/\`Current Disk Write High\`
        | sort \`Forecasted High Disk Write\` desc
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

export const DiskWrite = ({tenantId, timeframe, topN, trafficChangePercent, trafficLoadData}) => {
    const { segments } = useSegments();

    type ProcessedData = {hostName: string, value: number, difference: number};
    const columns = useMemo<DataTableV2ColumnDef<ProcessedData>[]>(
                    () => [
                        {
                            header: 'Host Name',
                            accessor: 'hostLink',
                            id: 'hostLink',
                            width: '2fr',
                            columnType: 'markdown'
                        },
                        {
                            header: 'Current Disk Write Low',
                            accessor: 'Current Disk Write Low',
                            id: 'Current Disk Write Low',
                            width: '1fr',
                            formatter: TIME_FORMATTER,
                            thresholds: threshold0115('Current Disk Write Low')
                        },
                        {
                            header: 'Current Disk Write Avg',
                            accessor: 'Current Disk Write Avg',
                            id: 'Current Disk Write Avg',
                            width: '1fr',
                            formatter: TIME_FORMATTER,
                            thresholds: threshold0115('Current Disk Write Avg')
                        },
                        {
                            header: 'Current Disk Write High',
                            accessor: 'Current Disk Write High',
                            id: 'Current Disk Write High',
                            width: '1fr',
                            formatter: TIME_FORMATTER,
                            thresholds: threshold0115('Current Disk Write High')
                        },
                        {
                            header: 'Forecasted Low Disk Write',
                            accessor: 'Forecasted Low Disk Write',
                            id: 'Forecasted Low Disk Write',
                            width: '1fr',
                            formatter: TIME_FORMATTER,
                            thresholds: threshold0115('Forecasted Low Disk Write')
                        },
                        {
                            header: 'Forecasted Avg Disk Write',
                            accessor: 'Forecasted Avg Disk Write',
                            id: 'Forecasted Avg Disk Write',
                            width: '1fr',
                            formatter: TIME_FORMATTER,
                            thresholds: threshold0115('Forecasted Avg Disk Write')
                        },
                        {
                            header: 'Forecasted High Disk Write',
                            accessor: 'Forecasted High Disk Write',
                            id: 'Forecasted High Disk Write',
                            width: '1fr',
                            formatter: TIME_FORMATTER,
                            thresholds: threshold0115('Forecasted High Disk Write')
                        }
                    ],
                    []
                );


    const { data, isLoading, error } = useDql({
        query: QUERY(tenantId, topN, trafficChangePercent, trafficLoadData.records[0].traffic[3]),
        filterSegments: segments,
        defaultTimeframeStart: timeframe.from.absoluteDate,
        defaultTimeframeEnd: timeframe.to.absoluteDate,
    });

    const processedData: ProcessedData[] = useMemo(() => {
        if(!data?.records) { return [] }
        return data.records.map((r) => {
            const url = `https://${tenantId}.apps.dynatrace.com/ui/apps/dynatrace.infraops/explorer/Hosts?perspective=Default&fullPageId=${r.entityId}&timeframeStart=now()-7d&timeframeEnd=now()#filtering="Host+name"="${r.entityHost}"`
            return {
                ...r,
                hostLink:`[${r.entityHost}](${encodeURI(url)})`
            }
        }) as any[]
    }, [data])

    return (
        <DataTableV2 columns={columns} data={processedData} loading={isLoading} fullWidth style={{maxHeight: '15vh'}}></DataTableV2>
    )
}

