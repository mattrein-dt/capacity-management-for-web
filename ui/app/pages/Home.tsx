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
    newParsedData.loadChange = newParsedData.load.current.average + (newParsedData.load.current.average * (newParsedData.load.current.percentChange / 100)) - newParsedData.load.current.average
    console.log(newParsedData)
    setNewParsedData(newParsedData)
    onChange(newParsedData)
  }, [coreData, trafficPercent])


  useEffect(() => { refetch() }, [segments])

  return (
    <>
      {!newParsedData ?
        <>loading</> :
        <TrafficAnalysis data={newParsedData} timeframe={timeframe} />
      }
      <Heading level={2}>Forecast</Heading>
      <Divider></Divider>
      {!newParsedData ?
        <>loading</> :
        <Forecasts data={newParsedData}/>
      }
    </>
  );
};
