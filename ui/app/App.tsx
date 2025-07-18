import { Page, TitleBar } from "@dynatrace/strato-components-preview/layouts";
import React, { useMemo, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { Header } from "./components/Header";
import { Home } from "./pages/Home";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { HOSTS_QUERY } from "./queries";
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


  const handleTimeframeChange = (timeframe) => {
    console.log(timeframe)
  }

  return (
    <Page>
      <Page.Header>
        <Header timeframe={timeframe} onTimeframeChange={setTimeframe} />
        <Flex flexDirection="row" justifyContent="start" padding={2} paddingBottom={32} alignContent="space-between">
          <Filters availableHosts={hosts} onFilterChange={handleFilterChange} onShowTopN={()=>setSheetOpen(true)}/>
          <SegmentTimelineFilter timeframe={timeframe} onTimeframeChange={setTimeframe}/>
        </Flex>
        <Flex flexDirection="row" justifyContent="start" padding={2} paddingBottom={32}>
          <CapacitySlider value={trafficPercent} onCapacityChange={onTrafficPercentChange} />
        </Flex>
      </Page.Header>
      <Page.Main>
        <TitleBar>
          <TitleBar.Title>Traffic Analysis</TitleBar.Title>
          {/* <TitleBar.Subtitle>
            Place your main content in this area
          </TitleBar.Subtitle> */}
          <TitleBar.Action>
            <Page.PanelControlButton />
          </TitleBar.Action>
        </TitleBar>


        {!hosts?.length ? <>Loading</> :
          <>

            {!selectedHosts.length ?
              <>Select hosts</> :
              <Routes>
                <Route path="/" element={<Home timeframe={timeframe} hosts={selectedHosts} trafficPercent={trafficPercent} onChange={setCoreData}/>} />
              </Routes>
            }
          </>
        }
      </Page.Main>
      { coreData && 
        <Page.DetailView style={{ display: 'flex', flexDirection: 'column' }}>
          <TitleBar>
            <TitleBar.Title>Metrics</TitleBar.Title>
            {/* <TitleBar.Subtitle>
              For content related to the main area
            </TitleBar.Subtitle> */}
            <TitleBar.Action>
              <Page.PanelControlButton />
            </TitleBar.Action>
          </TitleBar>
          <MetricsDetail coreData={coreData}/>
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
        <TopNEntities trafficChangePercent={trafficPercent}/>
      </Sheet>
    </Page>
  );
};
