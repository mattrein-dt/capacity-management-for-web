import { Page } from "@dynatrace/strato-components-preview/layouts";
import React from "react";
import { Route, Routes } from "react-router-dom";
import { Data } from "./pages/Data";
import { Header } from "./components/Header";
import { Home } from "./pages/Home";
import { useDqlQuery } from "@dynatrace-sdk/react-hooks";
import { HOSTS_QUERY, TOTAL_TRAFFIC_QUERY } from "./queries";

export const App = () => {

  const hostsQueryResult = useDqlQuery({ body: { query: HOSTS_QUERY } });
  const totalTrafficQueryResult = useDqlQuery({ body: { query: TOTAL_TRAFFIC_QUERY } });
  
  return (
    <Page>
      <Page.Header>
        <Header />
      </Page.Header>
      <Page.Main>
        <Routes>
          <Route path="/" element={<Home hostsQueryResult={hostsQueryResult} totalTrafficQueryResult={totalTrafficQueryResult}/>} />
          <Route path="/data" element={<Data />} />
        </Routes>
      </Page.Main>
    </Page>
  );
};
