import React from "react";

import { useCurrentTheme } from "@dynatrace/strato-components/core";
import { Container, Flex } from "@dynatrace/strato-components/layouts";
import { Heading } from "@dynatrace/strato-components/typography";
import { TotalTraffic } from "./TotalTraffic";
import { Gauge } from "./Gauge";

export const TrafficAnalysis = ({totalTrafficQueryResult}: any) => {
  const theme = useCurrentTheme();
  return (
    <Flex flexDirection="row" justifyContent="space-between" padding={24}>
      <TotalTraffic totalTrafficQueryResult={totalTrafficQueryResult} />
      <Gauge />
      <Gauge />
      <Gauge />
      <Gauge />
      <Gauge />
    </Flex>
  );
};
