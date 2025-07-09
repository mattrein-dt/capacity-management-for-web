import React from "react";

import { useCurrentTheme } from "@dynatrace/strato-components/core";
import { Container, Flex } from "@dynatrace/strato-components/layouts";

import { Filters } from "../components/Filters";
import CapacitySlider from "../components/CapacitySlider";
import { Heading } from "@dynatrace/strato-components/typography";
import { TrafficAnalysis } from "../components/TrafficAnalysis";
import { Forecasts } from "../components/Forecasts";

export const Home = ({hostsQueryResult, totalTrafficQueryResult}: any) => {
  const theme = useCurrentTheme();
  return (
    <>
      <Flex flexDirection="row" justifyContent="start" padding={2} paddingBottom={32}>
        <Filters hostsQueryResult={hostsQueryResult}/>
        <CapacitySlider />
      </Flex>
      <Container variant="accent" style={{ justifyContent: 'center' }}><Heading>Traffic Analysis</Heading></Container>
      <TrafficAnalysis totalTrafficQueryResult={totalTrafficQueryResult} />
      <Container variant="accent" style={{ justifyContent: 'center' }}><Heading>Forecast</Heading></Container>
      <Forecasts/>
    </>
  );
};
