/* eslint-disable no-secrets/no-secrets */
import React from "react";


const QUERY = (topN)=> {
    return `
        timeseries {
        cpuUsage = avg(dt.host.cpu.usage), 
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
        | fieldsAdd cpuUsage.Median = arrayAvg(cpuUsage)
        | fieldsAdd cpuUsage.AvgLowerThanMedian = arrayAvg(iCollectArray(if(cpuUsage[] < cpuUsage.Median, cpuUsage[], else: null)))
        | fieldsAdd cpuUsage.AvgHigherThanMedian = arrayAvg(iCollectArray(if(cpuUsage[] > cpuUsage.Median, cpuUsage[], else: null)))
        | fieldsAdd cpuUsage.PercentChange = 100 * (cpuUsage.AvgHigherThanMedian - cpuUsage.AvgLowerThanMedian) / (cpuUsage.AvgLowerThanMedian)
        | fieldsAdd ForecastedHighTrafficCPU = cpuUsage.AvgHigherThanMedian*(1 + toDouble($TrafficChangePercent)*(cpuUsage.PercentChange/toDouble(Traffic.PercentChange))/100)
        | fields \`Host Name\` = entityName(dt.entity.host), \`Forecasted High Traffic CPU\` = arrayMax(array(0, arrayMin(array(ForecastedHighTrafficCPU, 100)))), cpuUsage.AvgHigherThanMedian
        | fieldsAdd \`CPU Difference\` = \`Forecasted High Traffic CPU\` - cpuUsage.AvgHigherThanMedian
        | fieldsRemove cpuUsage.AvgHigherThanMedian
        | sort \`Forecasted High Traffic CPU\` desc
        | limit toLong(${topN})
        `;
}


export const CPU = ({topN}) => {
    return (
        <>CPU: {topN}</>
)
}

