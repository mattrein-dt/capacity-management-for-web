import React from "react";

import { Flex } from "@dynatrace/strato-components/layouts";
import { TotalTraffic } from "./TotalTraffic";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { TOTAL_TRAFFIC_QUERY } from "../queries";
import { GaugeChart } from "@dynatrace/strato-components-preview/charts";
import { units } from '@dynatrace-sdk/units';
import { useSegments } from "@dynatrace/strato-components-preview/filters";

const PERCENT_FORMATTER = { input: units.percentage.percent, output: units.percentage.percent, minimumFractionDigits: 2, maximumFractionDigits: 2, };
const TIME_FORMATTER = { input: units.time.millisecond, output: units.time.millisecond, minimumFractionDigits: 2, maximumFractionDigits: 2, };

export const TrafficAnalysis = ({ data, timeframe }: any) => {
  const { segments } = useSegments();

  const { data: totalTrafficData, isLoading: totalTrafficIsLoading, error: totalTrafficError } = useDql({
      query: TOTAL_TRAFFIC_QUERY,
      defaultTimeframeStart: timeframe.from.absoluteDate,
      defaultTimeframeEnd: timeframe.to.absoluteDate,
      timezone: 'America/Chicago',
      filterSegments: segments || [] })

  return (
    <Flex flexDirection="row" justifyContent="space-between" padding={24}>
      <TotalTraffic data={totalTrafficData} isLoading={totalTrafficIsLoading} />
      {
        data.metrics.map((metric) => {
          const formatter = metric.type == 'percent' ? PERCENT_FORMATTER : TIME_FORMATTER;
          return (
            <GaugeChart
              key={metric.name}
              value={metric.forecast.high}
              height="250px"
              color="#2a7453"
              min={0}
              max={Math.max((metric.max || 100), metric.forecast.high)}
              formatter={formatter}
              >
              <GaugeChart.Label>{metric.name} Forecast</GaugeChart.Label>
              <GaugeChart.Threshold value={metric.thresholds[0]} showIndicator color="#a9780f" />
              <GaugeChart.Threshold value={metric.thresholds[1]} showIndicator color="#ae132d" />
            </GaugeChart>
          )
        })
      }

{/* 
      <GaugeChart value={coreData.cpuForecastedHigh} height="250px" color="#2a7453" min={0} max={100} formatter={PERCENT_FORMATTER}>
        <GaugeChart.Label>CPU Forecast</GaugeChart.Label>
        <GaugeChart.Threshold value={80} showIndicator color="#a9780f" />
        <GaugeChart.Threshold value={90} showIndicator color="#ae132d" />
      </GaugeChart>
      <GaugeChart value={coreData.memoryForecastedHigh} height="250px" color="#2a7453" min={0} max={100} formatter={PERCENT_FORMATTER}>
        <GaugeChart.Label>Memory Forecast</GaugeChart.Label>
        <GaugeChart.Threshold value={80} showIndicator color="#a9780f" />
        <GaugeChart.Threshold value={90} showIndicator color="#ae132d" />
      </GaugeChart>
      <GaugeChart value={coreData.diskReadForecastedHigh} height="250px" color="#2a7453" min={0} max={Math.max(3, coreData.diskReadForecastedHigh)} formatter={TIME_FORMATTER}>
        <GaugeChart.Label>Disk Read Forecast</GaugeChart.Label>
        <GaugeChart.Threshold value={1} showIndicator color="#a9780f" />
        <GaugeChart.Threshold value={1.5} showIndicator color="#ae132d" />
      </GaugeChart>
      <GaugeChart value={coreData.diskWriteForecastedHigh} height="250px" color="#2a7453" min={0} max={Math.max(8, coreData.diskWriteForecastedHigh)} formatter={TIME_FORMATTER}>
        <GaugeChart.Label>Disk Write Forecast</GaugeChart.Label>
        <GaugeChart.Threshold value={2} showIndicator color="#a9780f" />
        <GaugeChart.Threshold value={4} showIndicator color="#ae132d" />
      </GaugeChart>
      <GaugeChart value={coreData.diskFreeForecastedHigh} height="250px" color="#2a7453" min={0} max={100} formatter={PERCENT_FORMATTER}>
        <GaugeChart.Label>Disk Free Forecast</GaugeChart.Label>
        <GaugeChart.Threshold value={80} showIndicator color="#a9780f" />
        <GaugeChart.Threshold value={90} showIndicator color="#ae132d" />
      </GaugeChart> */}
    </Flex>
  );
};
