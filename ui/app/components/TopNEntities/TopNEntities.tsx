import React, { useState } from "react";
import { CPU } from "./CPU";
import { Flex } from "@dynatrace/strato-components/layouts";
import { NumberInput } from "@dynatrace/strato-components-preview/forms";
import { Memory } from "./Memory";
import { DiskRead } from "./DiskRead";
import { DiskWrite } from "./DiskWrite";
import { DiskFree } from "./DiskFree";


export const TopNEntities = ({tenantId, trafficChangePercent}) => {
    const [topN, setTopN] = useState<number | null>(10)


    return (
        <Flex flexDirection="column">
            <NumberInput aria-label="Top N" value={topN} onChange={setTopN} style={{ width: '200px' }} />
            <CPU tenantId={tenantId} topN={topN} trafficChangePercent={trafficChangePercent}></CPU>
            <Memory tenantId={tenantId} topN={topN} trafficChangePercent={trafficChangePercent}></Memory>
            <DiskRead tenantId={tenantId} topN={topN} trafficChangePercent={trafficChangePercent}></DiskRead>
            <DiskWrite tenantId={tenantId} topN={topN} trafficChangePercent={trafficChangePercent}></DiskWrite>
            <DiskFree tenantId={tenantId} topN={topN} trafficChangePercent={trafficChangePercent}></DiskFree>
        </Flex>
    )
}