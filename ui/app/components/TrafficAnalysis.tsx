import React from "react";

import { Flex } from "@dynatrace/strato-components/layouts";
import { TotalTraffic } from "./TotalTraffic";
import { GaugeChart } from "@dynatrace/strato-components-preview/charts";
import { units } from '@dynatrace-sdk/units';


const PERCENT_FORMATTER = { input: units.percentage.percent, output: units.percentage.percent, minimumFractionDigits: 2, maximumFractionDigits: 2, };
const TIME_FORMATTER = { input: units.time.millisecond, output: units.time.millisecond, minimumFractionDigits: 2, maximumFractionDigits: 2, };

export const TrafficAnalysis = ({ data, queryResult }: any) => {

  return (
    <Flex flexDirection="row" justifyContent="space-between" padding={24}>
      <TotalTraffic data={data} queryResult={queryResult}/>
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
    </Flex>
  );
};
