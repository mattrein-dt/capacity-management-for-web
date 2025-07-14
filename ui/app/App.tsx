import { Page } from "@dynatrace/strato-components-preview/layouts";
import React from "react";
import { Route, Routes } from "react-router-dom";
import { Data } from "./pages/Data";
import { Header } from "./components/Header";
import { Home } from "./pages/Home";
import { useDqlQuery } from "@dynatrace-sdk/react-hooks";
import { HOSTS_QUERY, TOTAL_TRAFFIC_QUERY } from "./queries";
import { Flex } from "@dynatrace/strato-components/layouts";
import { Filters } from "./components/Filters";
import CapacitySlider from "./components/CapacitySlider";

export const App = () => {

  const hostsQueryResult = useDqlQuery({ body: { query: HOSTS_QUERY } });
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
        <Flex flexDirection="row" justifyContent="start" padding={2} paddingBottom={32}>
          <Filters hostsQueryResult={hostsQueryResult}/>
          <CapacitySlider value={100} onCapacityChange={onTrafficPercentChange}/>
        </Flex>
        <Routes>
          <Route path="/" element={<Home hostsQueryResult={hostsQueryResult} totalTrafficQueryResult={totalTrafficQueryResult}/>} />
          <Route path="/data" element={<Data />} />
        </Routes>
      </Page.Main>
    </Page>
  );
};
