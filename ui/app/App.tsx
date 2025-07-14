import { Page } from "@dynatrace/strato-components-preview/layouts";
import React, { useMemo, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { Data } from "./pages/Data";
import { Header } from "./components/Header";
import { Home } from "./pages/Home";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { HOSTS_QUERY } from "./queries";
import { Flex } from "@dynatrace/strato-components/layouts";
import { Filters } from "./components/Filters";
import CapacitySlider from "./components/CapacitySlider";

export const App = () => {

  const [trafficPercent, setTracfficPercent] = useState(100);
  const [selectedHosts, setSelectedHosts] = useState([]);

  const { data, error, isLoading } = useDql({ query: HOSTS_QUERY });

  const hosts = useMemo<string[]>(() => {
    if (!data?.records) { return []; }
    return data.records[0].distinctHostNames as string[]
  }, [data])



  const handleFilterChange = (newValue) => {
    setSelectedHosts(newValue)
  }

  const onTrafficPercentChange = (newValue) => {
    setTracfficPercent(newValue)
  }

  return (
    <Page>
      <Page.Header>
        <Header />
      </Page.Header>
      <Page.Main>
        {!hosts?.length ? <>Loading</> :
          <>
            <Flex flexDirection="row" justifyContent="start" padding={2} paddingBottom={32}>
              <Filters availableHosts={hosts} onFilterChange={handleFilterChange} />
              <CapacitySlider value={trafficPercent} onCapacityChange={onTrafficPercentChange} />
            </Flex>
            {!selectedHosts.length ?
              <>Select hosts</> :
              <Routes>
                <Route path="/" element={<Home hosts={selectedHosts} trafficPercent={trafficPercent} />} />
                <Route path="/data" element={<Data />} />
              </Routes>
            }
          </>
        }
      </Page.Main>
    </Page>
  );
};
