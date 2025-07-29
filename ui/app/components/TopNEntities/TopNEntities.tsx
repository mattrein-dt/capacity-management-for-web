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


export const TopNEntities = ({ tenantId, timeframe, hosts, trafficChangePercent }) => {
    const { segments } = useSegments()
    const [topN, setTopN] = useState<number | null>(10)

    const { data, error, refetch } = useDql({
        query: TRAFFIC_LOAD_QUERY(hosts),
        filterSegments: segments,
        defaultTimeframeStart: timeframe.from.absoluteDate,
        defaultTimeframeEnd: timeframe.to.absoluteDate,
        // timezone: 'America/Chicago'
    })

    console.log(data)

    return (
        <>
            {data?.records &&
                <>
                    {!data.records[0] ?
                        <FullPageMessage message="No load data for selected host(s)."/> :
                        <Flex flexDirection="column">
                            <NumberInput aria-label="Top N" value={topN} onChange={setTopN} style={{ width: '200px' }} />
                            <CPU tenantId={tenantId} timeframe={timeframe} topN={topN} trafficChangePercent={trafficChangePercent}></CPU>
                            <Memory tenantId={tenantId} timeframe={timeframe} topN={topN} trafficChangePercent={trafficChangePercent}></Memory>
                            <DiskRead tenantId={tenantId} timeframe={timeframe} topN={topN} trafficChangePercent={trafficChangePercent} trafficLoadData={data}></DiskRead>
                            <DiskWrite tenantId={tenantId} timeframe={timeframe} topN={topN} trafficChangePercent={trafficChangePercent} trafficLoadData={data}></DiskWrite>
                            <DiskFree tenantId={tenantId} timeframe={timeframe} topN={topN} trafficChangePercent={trafficChangePercent}></DiskFree>
                        </Flex>
                    }
                </>
            }
        </>
    )
}