import { Page, TitleBar } from "@dynatrace/strato-components-preview/layouts";
import React, { useMemo, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { Home } from "./pages/Home";
import { Flex } from "@dynatrace/strato-components/layouts";
import { Filters } from "./components/Filters";
import CapacitySlider from "./components/CapacitySlider";
import { TimeframeV2 } from "@dynatrace/strato-components-preview/core";
import { subDays } from 'date-fns';
import { MetricsDetail } from "./components/MetricsDetail";
import { Sheet } from "@dynatrace/strato-components-preview/overlays";
import { Button } from "@dynatrace/strato-components/buttons";
import { TopNEntities } from "./components/TopNEntities/TopNEntities";
import { SegmentTimelineFilter } from "./components/SegmentTimeframeSelector";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { TENANT_QUERY } from "./queries";
import { FullPageMessage } from "./components/FullPageMessage";

const today = new Date();
today.setUTCHours(23, 0, 0, 0);

const TIMEFRAME: TimeframeV2 = {
  from: {
    absoluteDate: subDays(today, 30).toISOString(),
    value: 'now()-2h',
    type: 'expression',
  },
  to: {
    absoluteDate: subDays(today, 0).toISOString(),
    value: 'now()',
    type: 'expression',
  }
}

export const App = () => {

  const [trafficPercent, setTracfficPercent] = useState(100);
  const [selectedHosts, setSelectedHosts] = useState([]);
  const [timeframe, setTimeframe] = useState<TimeframeV2>(TIMEFRAME);
  const [coreData, setCoreData] = useState()
  const [sheetOpen, setSheetOpen] = useState(false);

  const { data: tenantData } = useDql({query: TENANT_QUERY})

  const tenantId = useMemo(()=> {
    if(!tenantData?.records) { return}
    return tenantData?.records[0].tenantId;
  }, [tenantData])

  const handleFilterChange = (newValue) => {
    setSelectedHosts(newValue)
  }

  const onTrafficPercentChange = (newValue) => {
    setTracfficPercent(newValue)
  }

  return (
    <Page>
      <Page.Header>
        <Header timeframe={timeframe} onTimeframeChange={setTimeframe} />
        <Flex flexDirection="row" justifyContent="start" padding={2} paddingBottom={0} style={{ justifyContent: 'space-between' }}>
          <Filters timeframe={timeframe} onFilterChange={handleFilterChange} onShowTopN={() => setSheetOpen(true)} />
          <SegmentTimelineFilter timeframe={timeframe} onTimeframeChange={setTimeframe} />
        </Flex>
        <Flex flexDirection="row" justifyContent="start" padding={2} paddingBottom={6}>
          <CapacitySlider value={trafficPercent} onCapacityChange={onTrafficPercentChange} />
        </Flex>
      </Page.Header>
      <Page.Main>
        {
          !selectedHosts.length
            ?
            <FullPageMessage message="Select host(s)."/>
            :
            <>
              <TitleBar>
                <TitleBar.Title>Traffic Analysis</TitleBar.Title>
                <TitleBar.Action>
                  <Page.PanelControlButton />
                </TitleBar.Action>
              </TitleBar>
              <Home timeframe={timeframe} hosts={selectedHosts} trafficPercent={trafficPercent} onChange={setCoreData} />
            </>
        }

      </Page.Main>
      {coreData &&
        <Page.DetailView style={{ display: 'flex', flexDirection: 'column' }} defaultDismissed={true}>
          <TitleBar>
            <TitleBar.Title>Metrics</TitleBar.Title>
            {/* <TitleBar.Subtitle>
              For content related to the main area
            </TitleBar.Subtitle> */}
            <TitleBar.Action>
              <Page.PanelControlButton />
            </TitleBar.Action>
          </TitleBar>
          <MetricsDetail data={coreData} />
        </Page.DetailView>
      }
      <Sheet
        title={`Top ${10} impacted entities`}
        show={sheetOpen}
        onDismiss={() => setSheetOpen(false)}
        actions={
          <Button variant="emphasized" onClick={() => setSheetOpen(false)}>
            Close
          </Button>
        }
      >
        <TopNEntities tenantId={tenantId} timeframe={timeframe} hosts={selectedHosts} trafficChangePercent={trafficPercent} />
      </Sheet>
    </Page>
  );
};
