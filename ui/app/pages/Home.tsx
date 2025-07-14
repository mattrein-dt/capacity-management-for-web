import React, { useMemo } from "react";

import { useCurrentTheme } from "@dynatrace/strato-components/core";
import { Container, Flex } from "@dynatrace/strato-components/layouts";

import { Heading } from "@dynatrace/strato-components/typography";
import { TrafficAnalysis } from "../components/TrafficAnalysis";
import { Forecasts } from "../components/Forecasts";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { DATA_QUERY, TOTAL_TRAFFIC_QUERY } from "../queries";

export const Home = ({ hosts, trafficPercent }: any) => {
  // console.log(`hosts: ${hosts.length}`)
  // console.log(DATA_QUERY(hosts))
  const { data, isLoading, error } = useDql({ query: DATA_QUERY(hosts) })

  const coreData = useMemo(() => {
    // console.log(data)

    if (!data?.records) { return null; }
    return data.records[0]
  }, [data])


  return (
    <>
      {isLoading ? <>loading</> :
        <>
          <Container variant="accent" style={{ justifyContent: 'center' }}><Heading>Traffic Analysis</Heading></Container>
          <TrafficAnalysis totalTrafficQueryResult={coreData} />
          {/* <Container variant="accent" style={{ justifyContent: 'center' }}><Heading>Forecast</Heading></Container>
          <Forecasts /> */}
        </>
      }
    </>
  );
};
