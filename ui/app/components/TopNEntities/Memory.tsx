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
        memUsage = avg(dt.host.memory.usage), 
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
        | fieldsAdd memUsage.Median = arrayAvg(memUsage)
        | fieldsAdd memUsage.AvgLowerThanMedian = arrayAvg(iCollectArray(if(memUsage[] < memUsage.Median, memUsage[], else: null)))
        | fieldsAdd memUsage.AvgHigherThanMedian = arrayAvg(iCollectArray(if(memUsage[] > memUsage.Median, memUsage[], else: null)))
        | fieldsAdd memUsage.PercentChange = 100 * (memUsage.AvgHigherThanMedian - memUsage.AvgLowerThanMedian) / (memUsage.AvgLowerThanMedian)
        | fieldsAdd ForecastedLowTrafficMEM = memUsage.AvgLowerThanMedian*(1 + toDouble(${trafficChangePercent})*(memUsage.PercentChange/toDouble(${trafficLoadPercent}))/100)
        | fieldsAdd ForecastedAvgTrafficMEM = memUsage.Median*(1 + toDouble(${trafficChangePercent})*(memUsage.PercentChange/toDouble(${trafficLoadPercent}))/100)
        | fieldsAdd ForecastedHighTrafficMEM = memUsage.AvgHigherThanMedian*(1 + toDouble(${trafficChangePercent})*(memUsage.PercentChange/toDouble(${trafficLoadPercent}))/100)
        | fields \`Host Name\` = concat("[",entityName(dt.entity.host),"](https://","${tenantId}",".apps.dynatrace.com/ui/apps/dynatrace.infraops/explorer/Hosts?perspective=Default#filtering=%22Host+name%22+%3D+",entityName(dt.entity.host),"+)"), \`Current MEM Low\` = memUsage.AvgLowerThanMedian, \`Current MEM Avg\` = memUsage.Median, \`Current MEM High\` = memUsage.AvgHigherThanMedian, \`Forecasted Low MEM\` = ForecastedLowTrafficMEM, \`Forecasted Avg MEM\` = ForecastedAvgTrafficMEM, \`Forecasted High MEM\` = ForecastedHighTrafficMEM 
            , entityHost = entityName(dt.entity.host), entityId = dt.entity.host
        | sort \`Forecasted High MEM\` desc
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


export const Memory = ({ tenantId, timeframe, topN, trafficChangePercent, trafficLoadData }) => {
    const { segments } = useSegments();

    type ProcessedData = { hostName: string, value: number, difference: number };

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
                header: 'Current MEM Low',
                accessor: 'Current MEM Low',
                id: 'Current CPU Low',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
                thresholds: threshold8090('Current MEM Low')
            },
            {
                header: 'Current MEM Avg',
                accessor: 'Current MEM Avg',
                id: 'Current MEM Avg',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
                thresholds: threshold8090('Current MEM Avg')
            },
            {
                header: 'Current MEM High',
                accessor: 'Current MEM High',
                id: 'Current MEM High',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
                thresholds: threshold8090('Current MEM High')
            },
            {
                header: 'Forecasted Low MEM',
                accessor: 'Forecasted Low MEM',
                id: 'Forecasted Low MEM',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
                thresholds: threshold8090('Forecasted Low MEM')
            },
            {
                header: 'Forecasted Avg MEM',
                accessor: 'Forecasted Avg MEM',
                id: 'Forecasted Avg MEM',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
                thresholds: threshold8090('Forecasted Avg MEM')
            },
            {
                header: 'Forecasted High MEM',
                accessor: 'Forecasted High MEM',
                id: 'Forecasted High MEM',
                width: '1fr',
                formatter: PERCENT_FORMATTER,
                thresholds: threshold8090('Forecasted High MEM')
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

