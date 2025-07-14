import React from "react";

import { Flex } from "@dynatrace/strato-components/layouts";
import { TotalTraffic } from "./TotalTraffic";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { TOTAL_TRAFFIC_QUERY } from "../queries";
import { GaugeChart } from "@dynatrace/strato-components-preview/charts";
import { units } from '@dynatrace-sdk/units';

const PERCENT_FORMATTER = {input: units.percentage.percent,output: units.percentage.percent,};

export const TrafficAnalysis = ({ coreData }: any) => {
  // IS THIS THE APPROPRIATE PLACE TO DO THIS QUERY?
  const { data: totalTrafficData, isLoading: totalTrafficIsLoading, error: totalTrafficError } = useDql({ query: TOTAL_TRAFFIC_QUERY })

  return (
    <Flex flexDirection="row" justifyContent="space-between" padding={24}>
      <TotalTraffic data={totalTrafficData} isLoading={totalTrafficIsLoading} />
      <GaugeChart value={coreData.forecastedCPU} height="250px" color="#2a7453" min={0} max={100} formatter={PERCENT_FORMATTER}>
        <GaugeChart.Label>CPU Forecast</GaugeChart.Label>
        <GaugeChart.Threshold value={80} showIndicator color="a9780f"/>
        <GaugeChart.Threshold value={90} showIndicator color="ae132d"/>
      </GaugeChart>
      <GaugeChart value={coreData.forecastedMemory} height="250px" color="#2a7453" min={0} max={100} formatter={PERCENT_FORMATTER}>
        <GaugeChart.Label>Memory Forecast</GaugeChart.Label>
        <GaugeChart.Threshold value={80} showIndicator color="#a9780f"/>
        <GaugeChart.Threshold value={90} showIndicator color="#ae132d"/>
      </GaugeChart>
      <GaugeChart value={coreData.forecastedDiskRead} height="250px">
        <GaugeChart.Label>Disk Read Forecast</GaugeChart.Label>
      </GaugeChart>
      <GaugeChart value={coreData.forecastedDiskWrite} height="250px">
        <GaugeChart.Label>Disk Write Forecast</GaugeChart.Label>
      </GaugeChart>
      <GaugeChart value={coreData.forecastedDiskFree} height="250px" color="#2a7453" min={0} max={100} formatter={PERCENT_FORMATTER}>
        <GaugeChart.Label>Disk Free Forecast</GaugeChart.Label>
        <GaugeChart.Threshold value={80} showIndicator color="#a9780f"/>
        <GaugeChart.Threshold value={90} showIndicator color="#ae132d"/>
      </GaugeChart>
    </Flex>
  );
};
