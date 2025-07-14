import React from "react";

import { useCurrentTheme } from "@dynatrace/strato-components/core";
import { Container, Flex } from "@dynatrace/strato-components/layouts";
import { Heading } from "@dynatrace/strato-components/typography";
import { TotalTraffic } from "./TotalTraffic";
import { Gauge } from "./Gauge";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { TOTAL_TRAFFIC_QUERY } from "../queries";

export const TrafficAnalysis = ({coreData}: any) => {
  // IS THIS THE APPROPRIATE PLACE TO DO THIS QUERY?
  const { data: totalTrafficData, isLoading: totalTrafficIsLoading, error: totalTrafficError } = useDql({ query: TOTAL_TRAFFIC_QUERY })

  return (
    <Flex flexDirection="row" justifyContent="space-between" padding={24}>
      <TotalTraffic data={totalTrafficData} isLoading={totalTrafficIsLoading}/>
      <Gauge value={coreData.forecastedCPU}/>
      <Gauge value={coreData.forecastedMemory}/>
      <Gauge value={coreData.forecastedDiskRead}/>
      <Gauge value={coreData.forecastedDiskWrite}/>
      <Gauge value={coreData.forecastedDiskFree}/>
    </Flex>
  );
};
