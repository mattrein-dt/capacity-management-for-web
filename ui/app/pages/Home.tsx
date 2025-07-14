import React, { useMemo } from "react";

import { useCurrentTheme } from "@dynatrace/strato-components/core";
import { Container, Flex } from "@dynatrace/strato-components/layouts";

import { Heading } from "@dynatrace/strato-components/typography";
import { TrafficAnalysis } from "../components/TrafficAnalysis";
import { Forecasts } from "../components/Forecasts";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { DATA_QUERY, TOTAL_TRAFFIC_QUERY } from "../queries";


export const Home = ({ hosts, trafficPercent }: any) => {

  function calculateForecast(median, percentChange, trafficLoadPercentChange, trafficPercent) {
    const val =  median * (1 + trafficPercent * (percentChange / trafficLoadPercentChange) / 100);
    console.log(val)
    return Math.max(0,Math.min(100,val))
  }

  // console.log(`hosts: ${hosts.length}`)
  // console.log(DATA_QUERY(hosts))
  const { data, isLoading, error } = useDql({ query: DATA_QUERY(hosts) })

  const coreData = useMemo(() => {
    // console.log(data)

    if (!data?.records) { return null; }
    const coreData = data.records[0]
    coreData.forecastedCPU = calculateForecast(coreData.cpuUsageMedian, coreData.cpuUsagePercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    coreData.forecastedMemory = calculateForecast(coreData.memoryUsageMedian, coreData.memoryUsagePercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    coreData.forecastedDiskRead = calculateForecast(coreData.diskReadMedian, coreData.diskReadPercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    coreData.forecastedDiskWrite = calculateForecast(coreData.diskWriteMedian, coreData.diskWritePercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    coreData.forecastedDiskFree = calculateForecast(coreData.diskFreeMedian, coreData.diskFreePercentChange, coreData.trafficLoadPercentChange, trafficPercent)
    return coreData
  }, [data, trafficPercent])


  return (
    <>
      {!coreData ? <>loading</> :
        <>
          <Container variant="accent" style={{ justifyContent: 'center' }}><Heading>Traffic Analysis</Heading></Container>
          <TrafficAnalysis coreData={coreData} />
          {/* <Container variant="accent" style={{ justifyContent: 'center' }}><Heading>Forecast</Heading></Container>
          <Forecasts /> */}
        </>
      }
    </>
  );
};
