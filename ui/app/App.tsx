import { Page } from "@dynatrace/strato-components-preview/layouts";
import React, { useMemo } from "react";
import { Route, Routes } from "react-router-dom";
import { Data } from "./pages/Data";
import { Header } from "./components/Header";
import { Home } from "./pages/Home";
import { useDql, useDqlQuery } from "@dynatrace-sdk/react-hooks";
import { HOSTS_QUERY, TOTAL_TRAFFIC_QUERY } from "./queries";
import { Flex } from "@dynatrace/strato-components/layouts";
import { Filters } from "./components/Filters";
import CapacitySlider from "./components/CapacitySlider";

export const App = () => {

  const { data, error, isLoading } = useDql({ query: HOSTS_QUERY });

  const hosts = useMemo(() => {
    if (!data?.records) { return null; }
    return data.records[0].distinctHostNames
  }, [data])

  const totalTrafficQueryResult = useDqlQuery({ body: { query: TOTAL_TRAFFIC_QUERY } });

  const onTrafficPercentChange = (newValue) => {
    console.log(newValue)
  }

  return (
    <Page>
      <Page.Header>
        <Header />
      </Page.Header>
      <Page.Main>
        {!hosts ? <>Loading</> :
          <>
            <Flex flexDirection="row" justifyContent="start" padding={2} paddingBottom={32}>
              <Filters availableHosts={hosts} />
              <CapacitySlider value={100} onCapacityChange={onTrafficPercentChange} />
            </Flex>
            <Routes>
              <Route path="/" element={<Home hostsQueryResult={hosts} totalTrafficQueryResult={totalTrafficQueryResult} />} />
              <Route path="/data" element={<Data />} />
            </Routes>
          </>

        }


      </Page.Main>
    </Page>
  );
};
