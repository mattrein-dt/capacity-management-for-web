import React, { useEffect, useMemo, useState } from "react";

import { useCurrentTheme } from "@dynatrace/strato-components/core";
import { Container, Flex } from "@dynatrace/strato-components/layouts";

import { Heading } from "@dynatrace/strato-components/typography";
import { TrafficAnalysis } from "../components/TrafficAnalysis";
import { Forecasts } from "../components/Forecasts";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { DATA_QUERY, TOTAL_TRAFFIC_QUERY } from "../queries";


export const Home = ({ hosts, trafficPercent }: any) => {
  const [parsedData, setParsedData] = useState<any>()

  function calculateForecast(median, percentChange, trafficLoadPercentChange, trafficPercent) {
    const val =  median * (1 + trafficPercent * (percentChange / trafficLoadPercentChange) / 100);
    return Math.max(0,Math.min(100,val))
  }

  // console.log(`hosts: ${hosts.length}`)
  // console.log(DATA_QUERY(hosts))
  const { data, isLoading, error } = useDql({ query: DATA_QUERY(hosts) })

  const coreData = useMemo<any>(()=> {
    if (!data?.records) { return ; }
    return data.records[0]
  }, [data])

  useEffect(() => {
    if(!coreData) {return}
    const d = Object.assign({},coreData)
    d.cpuForecasted = calculateForecast(coreData.cpuMedian, coreData.cpuPercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.memoryForecasted = calculateForecast(coreData.memoryMedian, coreData.memoryPercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.diskReadForecasted = calculateForecast(coreData.diskReadMedian, coreData.diskReadPercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.diskWriteForecasted = calculateForecast(coreData.diskWriteMedian, coreData.diskWritePercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    d.diskFreeForecasted = calculateForecast(coreData.diskFreeMedian, coreData.diskFreePercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    console.log(d)
    debugger

    setParsedData(d)
  }, [coreData, trafficPercent])


  return (
    <>
      {!parsedData ? <>loading</> :
        <>
          <Container variant="accent" style={{ justifyContent: 'center' }}><Heading>Traffic Analysis</Heading></Container>
          <TrafficAnalysis coreData={parsedData} />
          <Container variant="accent" style={{ justifyContent: 'center' }}><Heading>Forecast</Heading></Container>
          <Forecasts coreData={parsedData}/>
        </>
      }
    </>
  );
};
