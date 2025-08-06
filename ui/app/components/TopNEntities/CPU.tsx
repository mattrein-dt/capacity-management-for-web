/* eslint-disable no-secrets/no-secrets */
import React, { useMemo } from "react";

import { DataTableV2, DataTableV2ColumnDef } from "@dynatrace/strato-components-preview/tables";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { useSegments } from "@dynatrace/strato-components-preview/filters";
import { units } from "@dynatrace-sdk/units";
import { CORE_METRIC } from "ui/app/queries";


const PERCENT_FORMATTER = { input: units.percentage.percent, output: units.percentage.percent, minimumFractionDigits: 2, maximumFractionDigits: 2, };


const QUERY = (tenantId, topN, trafficChangePercent, trafficLoadPercent) => {
    return `
        timeseries {
        cpuUsage = avg(dt.host.cpu.usage), 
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
        | fieldsAdd cpuUsage.Median = arrayAvg(cpuUsage)
        | fieldsAdd cpuUsage.AvgLowerThanMedian = arrayAvg(iCollectArray(if(cpuUsage[] < cpuUsage.Median, cpuUsage[], else: null)))
        | fieldsAdd cpuUsage.AvgHigherThanMedian = arrayAvg(iCollectArray(if(cpuUsage[] > cpuUsage.Median, cpuUsage[], else: null)))
        | fieldsAdd cpuUsage.PercentChange = 100 * (cpuUsage.AvgHigherThanMedian - cpuUsage.AvgLowerThanMedian) / (cpuUsage.AvgLowerThanMedian)
        | fieldsAdd ForecastedLowTrafficCPU = cpuUsage.AvgLowerThanMedian*(1 + toDouble(${trafficChangePercent})*(cpuUsage.PercentChange/toDouble(${trafficLoadPercent}))/100)
        | fieldsAdd ForecastedAvgTrafficCPU = cpuUsage.Median*(1 + toDouble(${trafficChangePercent})*(cpuUsage.PercentChange/toDouble(${trafficLoadPercent}))/100)
        | fieldsAdd ForecastedHighTrafficCPU = cpuUsage.AvgHigherThanMedian*(1 + toDouble(${trafficChangePercent})*(cpuUsage.PercentChange/toDouble(${trafficLoadPercent}))/100)
        | fields \`Host Name\` = concat("[",entityName(dt.entity.host),"](https://","${tenantId}",".apps.dynatrace.com/ui/apps/dynatrace.infraops/explorer/Hosts?perspective=Default#filtering=%22Host+name%22+%3D+",entityName(dt.entity.host),"+)"), \`Current CPU Low\` = cpuUsage.AvgLowerThanMedian, \`Current CPU Avg\` = cpuUsage.Median, \`Current CPU High\` = cpuUsage.AvgHigherThanMedian, \`Forecasted Low CPU\` = ForecastedLowTrafficCPU, \`Forecasted Avg CPU\` = ForecastedAvgTrafficCPU, \`Forecasted High CPU\` = ForecastedHighTrafficCPU 
            , entityHost = entityName(dt.entity.host), entityId = dt.entity.host
        | sort \`Forecasted High CPU\` desc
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


export const CPU = ({ tenantId, timeframe, topN, trafficChangePercent, trafficLoadData }) => {
    const { segments } = useSegments();
    const columns = useMemo<DataTableV2ColumnDef<any>[]>(
        () => [
            {
                header: 'Host Name',
                accessor: 'hostLink',
                id: 'hostLink',
                width: '2fr',
                columnType: 'markdown'
            },
            {
                header: 'Current CPU Low',
                accessor: 'Current CPU Low',
                id: 'Current CPU Low',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
                thresholds: threshold8090('Current CPU Low')
            },
            {
                header: 'Current CPU Avg',
                accessor: 'Current CPU Avg',
                id: 'Current CPU Avg',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
                thresholds: threshold8090('Current CPU Avg')
            },
            {
                header: 'Current CPU High',
                accessor: 'Current CPU High',
                id: 'Current CPU High',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
                thresholds: threshold8090('Current CPU High')
            },
            {
                header: 'Forecasted Low CPU',
                accessor: 'Forecasted Low CPU',
                id: 'Forecasted Low CPU',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
                thresholds: threshold8090('Forecasted Low CPU')
            },
            {
                header: 'Forecasted Avg CPU',
                accessor: 'Forecasted Avg CPU',
                id: 'Forecasted Avg CPU',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
                thresholds: threshold8090('Forecasted Avg CPU')
            },
            {
                header: 'Forecasted High CPU',
                accessor: 'Forecasted High CPU',
                id: 'Forecasted High CPU',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
                thresholds: threshold8090('Forecasted High CPU')
            }
        ],
        []
    );

    console.log(QUERY(tenantId, topN, trafficChangePercent, trafficLoadData.records[0].traffic[3]))
    const { data, isLoading, error } = useDql({
        query: QUERY(tenantId, topN, trafficChangePercent, trafficLoadData.records[0].traffic[3]),
        filterSegments: segments,
        defaultTimeframeStart: timeframe.from.absoluteDate,
        defaultTimeframeEnd: timeframe.to.absoluteDate,
    });


    const processedData: any[] = useMemo(() => {
        if (!data?.records) { return [] }
        return data.records.map((r) => {
            const url = `https://${tenantId}.apps.dynatrace.com/ui/apps/dynatrace.infraops/explorer/Hosts?perspective=Default&fullPageId=${r.entityId}&timeframeStart=now()-7d&timeframeEnd=now()#filtering="Host+name"="${r.entityHost}"`
            return {
                ...r,
                hostLink:`[${r.entityHost}](${encodeURI(url)})`
            }
        }) as any[]
    }, [data])

    return (
        <DataTableV2 columns={columns} data={processedData} loading={isLoading} fullWidth style={{ maxHeight: '15vh' }}></DataTableV2>
    )
}

