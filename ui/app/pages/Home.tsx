import React, { useEffect, useMemo, useState } from "react";

import { Divider } from "@dynatrace/strato-components/layouts";
import { Heading } from "@dynatrace/strato-components/typography";
import { TrafficAnalysis } from "../components/TrafficAnalysis";
import { Forecasts } from "../components/Forecasts";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { DATA_QUERY } from "../queries";
import { TimeframeV2 } from "@dynatrace/strato-components-preview/core";
import { useSegments } from "@dynatrace/strato-components-preview/filters";
import { Metric, Values } from "../models/metric";

type HomeProps = {
  timeframe: TimeframeV2,
  hosts: string[],
  trafficPercent: number,
  onChange: (data: any) => void,
}

export const Home = ({ timeframe, hosts, trafficPercent, onChange }: HomeProps) => {
  const { segments } = useSegments();
  const [parsedData, setParsedData] = useState<any>()
  const [newParsedData, setNewParsedData] = useState<any>()

  function calculateForecast(median, percentChange, trafficLoadPercentChange, trafficPercent) {
    const val = median * (1 + trafficPercent * (percentChange / trafficLoadPercentChange) / 100);
    return Math.max(0, Math.min(100, val))
  }

  const { data, isLoading, error, refetch } = useDql(
    {
      query: DATA_QUERY(hosts),
      defaultTimeframeStart: timeframe.from.absoluteDate,
      defaultTimeframeEnd: timeframe.to.absoluteDate,
      timezone: 'America/Chicago',
      filterSegments: segments || []
    }
  )

  const coreData = useMemo<any>(() => {
    if (!data?.records) { return; }
    return data.records[0]
  }, [data, timeframe])

  useEffect(() => {
    if (!coreData) { return }

    const newParsedData: any = {};
    newParsedData.load = {
      name: coreData[`load.name`],
      current: {
        average: coreData[`load.average`],
        low: coreData[`load.low`],
        high: coreData[`load.high`],
        percentChange: coreData[`load.percentChange`],
      }
    } as Metric

    newParsedData.metrics = [];
    for (let i = 1; i <= 5; i++) {
      const metric = new Metric(
        coreData[`metric${i}.name`],
        coreData[`metric${i}.type`],
        new Values(
          coreData[`metric${i}.average`],
          coreData[`metric${i}.low`],
          coreData[`metric${i}.high`],
          coreData[`metric${i}.percentChange`]
        ),
        coreData[`metric${i}.thresholds`],
        coreData[`metric${i}.max`],
      )
      metric.calculateForecasts(newParsedData.load, trafficPercent)
      newParsedData.metrics.push(metric);
    }
    console.log(newParsedData)
    setNewParsedData(newParsedData)

    const d = Object.assign({}, coreData)
    d.cpuForecastedLow = calculateForecast(coreData.cpuLower, coreData.cpuPercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.memoryForecastedLow = calculateForecast(coreData.memoryLower, coreData.memoryPercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.diskReadForecastedLow = calculateForecast(coreData.diskReadLower, coreData.diskReadPercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.diskWriteForecastedLow = calculateForecast(coreData.diskWriteLower, coreData.diskWritePercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.diskFreeForecastedLow = calculateForecast(coreData.diskFreeLower, coreData.diskFreePercentChange, coreData.trafficLoadPercentChange, trafficPercent)

    d.cpuForecasted = calculateForecast(coreData.cpuMedian, coreData.cpuPercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.memoryForecasted = calculateForecast(coreData.memoryMedian, coreData.memoryPercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.diskReadForecasted = calculateForecast(coreData.diskReadMedian, coreData.diskReadPercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.diskWriteForecasted = calculateForecast(coreData.diskWriteMedian, coreData.diskWritePercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.diskFreeForecasted = calculateForecast(coreData.diskFreeMedian, coreData.diskFreePercentChange, coreData.trafficLoadPercentChange, trafficPercent)

    d.cpuForecastedHigh = calculateForecast(coreData.cpuHigher, coreData.cpuPercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.memoryForecastedHigh = calculateForecast(coreData.memoryHigher, coreData.memoryPercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.diskReadForecastedHigh = calculateForecast(coreData.diskReadHigher, coreData.diskReadPercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.diskWriteForecastedHigh = calculateForecast(coreData.diskWriteHigher, coreData.diskWritePercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.diskFreeForecastedHigh = calculateForecast(coreData.diskFreeHigher, coreData.diskFreePercentChange, coreData.trafficLoadPercentChange, trafficPercent)

    d.cpuHighPercentChange = 100 * (d.cpuForecastedHigh - d.cpuHigher) / d.cpuHigher
    d.memoryHighPercentChange = 100 * (d.memoryForecastedHigh - d.memoryHigher) / d.memoryHigher
    d.diskReadHighPercentChange = 100 * (d.diskReadForecastedHigh - d.diskReadHigher) / d.diskReadHigher
    d.diskWriteHighPercentChange = 100 * (d.diskWriteForecastedHigh - d.diskWriteHigher) / d.diskWriteHigher
    d.diskFreeHighPercentChange = 100 * (d.diskFreeForecastedHigh - d.diskFreeHigher) / d.diskFreeHigher


    d.trafficChange = d.trafficLoadMedian + (d.trafficLoadMedian * (d.trafficLoadPercentChange / 100)) - d.trafficLoadMedian

    setParsedData(d)
    onChange(d)
  }, [coreData, trafficPercent])


  useEffect(() => { refetch() }, [segments])

  return (
    <>
      {!newParsedData ? <>loading</> :
        <>
          <TrafficAnalysis data={newParsedData} timeframe={timeframe} />
        </>
      }
      <Heading level={2}>Forecast</Heading>
      <Divider></Divider>
      {!newParsedData ? <>loading</> :
        <>
          <Forecasts data={newParsedData}/>
        </>
      }
    </>
  );
};
