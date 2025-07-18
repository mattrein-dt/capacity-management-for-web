import React, { useEffect, useMemo, useState } from "react";

import { useCurrentTheme } from "@dynatrace/strato-components/core";
import { Container, Divider, Flex } from "@dynatrace/strato-components/layouts";

import { Heading } from "@dynatrace/strato-components/typography";
import { TrafficAnalysis } from "../components/TrafficAnalysis";
import { Forecasts } from "../components/Forecasts";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { DATA_QUERY, TOTAL_TRAFFIC_QUERY } from "../queries";
import { TimeframeV2 } from "@dynatrace/strato-components-preview/core";
import { Button } from "@dynatrace/strato-components/buttons";

type HomeProps = {
  timeframe: TimeframeV2,
  hosts: string[],
  trafficPercent: number,
  onChange: (data: any) => void,
}

export const Home = ({timeframe, hosts, trafficPercent, onChange}: HomeProps) => {
  const [parsedData, setParsedData] = useState<any>()

  function calculateForecast(median, percentChange, trafficLoadPercentChange, trafficPercent) {
    const val =  median * (1 + trafficPercent * (percentChange / trafficLoadPercentChange) / 100);
    return Math.max(0,Math.min(100,val))
  }

  // console.log(`hosts: ${hosts.length}`)
  // console.log(DATA_QUERY(hosts))
  const { data, isLoading, error } = useDql({ query: DATA_QUERY(hosts), defaultTimeframeStart: timeframe.from.absoluteDate, defaultTimeframeEnd: timeframe.to.absoluteDate, timezone: 'America/Chicago' })

  const coreData = useMemo<any>(()=> {
    if (!data?.records) { return ; }
    return data.records[0]
  }, [data, timeframe])

  useEffect(() => {
    if(!coreData) {return}
    const d = Object.assign({},coreData)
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


  return (
    <>
      {!parsedData ? <>loading</> :
        <>
          {/* <Container variant="accent"><Heading level={4}>Traffic Analysis</Heading></Container> */}
          <TrafficAnalysis coreData={parsedData} />
          <Heading level={2}>Forecast</Heading>
          <Divider></Divider>
          <Forecasts coreData={parsedData}/>
        </>
      }
    </>
  );
};
