import { Page, TitleBar } from "@dynatrace/strato-components-preview/layouts";
import React, { useMemo, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { Data } from "./pages/Data";
import { Header } from "./components/Header";
import { Home } from "./pages/Home";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { HOSTS_QUERY } from "./queries";
import { Container, Flex, Grid } from "@dynatrace/strato-components/layouts";
import { Filters } from "./components/Filters";
import CapacitySlider from "./components/CapacitySlider";
import { TimeframeV2 } from "@dynatrace/strato-components-preview/core";
import { subDays } from 'date-fns';
import { Heading, Paragraph, Text } from "@dynatrace/strato-components/typography";
import { SingleValue } from "@dynatrace/strato-components-preview/charts";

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
        <Header timeframe={timeframe} onTimeframeChange={setTimeframe} />
        <Flex flexDirection="row" justifyContent="start" padding={2} paddingBottom={32}>
          <Filters availableHosts={hosts} onFilterChange={handleFilterChange} />
          <CapacitySlider value={trafficPercent} onCapacityChange={onTrafficPercentChange} />
        </Flex>
      </Page.Header>
      <Page.Main>
        {/* <TitleBar>
          <TitleBar.Action>
            <Page.PanelControlButton />
          </TitleBar.Action>
        </TitleBar> */}

        {!hosts?.length ? <>Loading</> :
          <>

            {!selectedHosts.length ?
              <>Select hosts</> :
              <Routes>
                <Route path="/" element={<Home timeframe={timeframe} hosts={selectedHosts} trafficPercent={trafficPercent} />} />
                <Route path="/data" element={<Data />} />
              </Routes>
            }
          </>
        }
      </Page.Main>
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
        <Container variant="accent"><Heading level={4}>Traffic Analysis</Heading></Container>
        <Paragraph>
          <Text as="p">Metric: value</Text>
          <Text as="p">Metric: value</Text>
          <Text as="p">Metric: value</Text>
          <Text as="p">Metric: value</Text>
        </Paragraph>

        <Grid gridTemplateColumns="repeat(4, 1fr)">
          <Container>
            <div
              style={{
                width: '200px',
                height: '200px',
              }}>
              <SingleValue data={0.84} unit={''} label="Low Traffic Average" />
            </div>
          </Container>
          <Container>
            <div
              style={{
                width: '200px',
                height: '200px',
              }}>
              <SingleValue data={0.89} unit={''} label="Traffic Average" />
            </div>
          </Container>
          <Container>
            <div
              style={{
                width: '200px',
                height: '200px',
              }}>
              <SingleValue data={0.96} unit={''} label="High Traffic Average" />
            </div>
          </Container>
          <Container>
            <div
              style={{
                width: '200px',
                height: '200px',
              }}>
              <SingleValue data={14.2} unit={'%'} label="Traffic Change" />
            </div>
          </Container>
        </Grid>






      </Page.DetailView>
    </Page>
  );
};
