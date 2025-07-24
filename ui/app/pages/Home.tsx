import React, { useEffect, useMemo, useState } from "react";

import { Divider } from "@dynatrace/strato-components/layouts";
import { Heading } from "@dynatrace/strato-components/typography";
import { TrafficAnalysis } from "../components/TrafficAnalysis";
import { Forecasts } from "../components/Forecasts";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { DATA_QUERY, TOTAL_TRAFFIC_QUERY } from "../queries";
import { TimeframeV2 } from "@dynatrace/strato-components-preview/core";
import { useSegments } from "@dynatrace/strato-components-preview/filters";
import { Metric, Values } from "../models/metric";
import { FullPageMessage } from "../components/FullPageMEssage";

type HomeProps = {
  timeframe: TimeframeV2,
  hosts: string[],
  trafficPercent: number,
  onChange: (data: any) => void,
}

export const Home = ({ timeframe, hosts, trafficPercent, onChange }: HomeProps) => {
  const { segments } = useSegments();
  const [parsedData, setParsedData] = useState<any>()
  const [noLoad, setNoLoad] = useState<boolean>(false);

  const { data, isLoading, error, refetch } = useDql(
    {
      query: DATA_QUERY(hosts),
      defaultTimeframeStart: timeframe.from.absoluteDate,
      defaultTimeframeEnd: timeframe.to.absoluteDate,
      timezone: 'America/Chicago',
      filterSegments: segments || []
    }
  )

  const { data: totalTrafficData, isLoading: totalTrafficIsLoading, error: totalTrafficError } = useDql({
    query: TOTAL_TRAFFIC_QUERY,
    defaultTimeframeStart: timeframe.from.absoluteDate,
    defaultTimeframeEnd: timeframe.to.absoluteDate,
    timezone: 'America/Chicago',
    filterSegments: segments || []
  })

  const coreData = useMemo<any>(() => {
    if (!data?.records) { return; }
    return data.records[0]
  }, [data, timeframe])


  useEffect(() => {
    if (!totalTrafficData?.records) { return }
    const load = totalTrafficData.records[0]['value.A']
    console.log(load)
    if (load == 0) {
      setNoLoad(true)
    }
  }, [totalTrafficData])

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
    newParsedData.percentChange = trafficPercent;
    setParsedData(newParsedData)
    onChange(newParsedData)
  }, [coreData, trafficPercent])


  useEffect(() => { refetch() }, [segments])

  return (
    <>
      {!parsedData ?
        <FullPageMessage message="Loading..."/> :
        <>
          {noLoad ?
            <FullPageMessage message="No load data for selected host(s)."/>
            :
            <>
              <TrafficAnalysis data={parsedData} totalTrafficData={totalTrafficData} totalTrafficIsLoading={totalTrafficIsLoading} />
              <Heading level={2}>Forecast</Heading>
              <Divider></Divider>
              <Forecasts data={parsedData} />
            </>
          }

        </>
      }
    </>
  );
};
