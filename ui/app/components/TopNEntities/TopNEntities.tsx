import React, { useState } from "react";
import { CPU } from "./CPU";
import { Flex } from "@dynatrace/strato-components/layouts";
import { NumberInput } from "@dynatrace/strato-components-preview/forms";
import { Memory } from "./Memory";
import { DiskRead } from "./DiskRead";
import { DiskWrite } from "./DiskWrite";
import { DiskFree } from "./DiskFree";
import { useDql } from "@dynatrace-sdk/react-hooks";
import { TRAFFIC_LOAD_QUERY } from "ui/app/queries";
import { useSegments } from "@dynatrace/strato-components-preview/filters";
import { FullPageMessage } from "../FullPageMessage";
import { subDays } from "date-fns";
import { TimeframeV2 } from "@dynatrace/strato-components-preview/core";

const today = new Date();

const timeframe: TimeframeV2 = {
  from: {
    absoluteDate: subDays(today, 7).toISOString(),
    value: 'now()-7d',
    type: 'expression',
  },
  to: {
    absoluteDate: subDays(today, 0).toISOString(),
    value: 'now()',
    type: 'expression',
  }
}

export const TopNEntities = ({ tenantId, hosts, trafficChangePercent, onNChange }) => {
    const { segments } = useSegments()
    const [topN, setTopN] = useState<number | null>(10)

    const { data, error, refetch } = useDql({
        query: TRAFFIC_LOAD_QUERY(hosts),
        filterSegments: segments,
        defaultTimeframeStart: timeframe.from.absoluteDate,
        defaultTimeframeEnd: timeframe.to.absoluteDate,
    })

    const handleNChange = (n)=> {
        onNChange(n)
        setTopN(n)
    }

    return (
        <>
            {data?.records &&
                <>
                    {!data.records[0] ?
                        <FullPageMessage message="No load data for selected host(s)."/> :
                        <Flex flexDirection="column">
                            <NumberInput aria-label="Top N" value={topN} onChange={handleNChange} style={{ width: '200px' }} />
                            <CPU tenantId={tenantId} timeframe={timeframe} topN={topN} trafficChangePercent={trafficChangePercent} trafficLoadData={data}></CPU>
                            <Memory tenantId={tenantId} timeframe={timeframe} topN={topN} trafficChangePercent={trafficChangePercent} trafficLoadData={data}></Memory>
                            <DiskRead tenantId={tenantId} timeframe={timeframe} topN={topN} trafficChangePercent={trafficChangePercent} trafficLoadData={data}></DiskRead>
                            <DiskWrite tenantId={tenantId} timeframe={timeframe} topN={topN} trafficChangePercent={trafficChangePercent} trafficLoadData={data}></DiskWrite>
                            <DiskFree tenantId={tenantId} timeframe={timeframe} topN={topN} trafficChangePercent={trafficChangePercent} trafficLoadData={data}></DiskFree>
                        </Flex>
                    }
                </>
            }
        </>
    )
}