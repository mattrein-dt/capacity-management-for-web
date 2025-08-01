import React from "react";

import { Flex } from "@dynatrace/strato-components/layouts";

import { SegmentSelector } from '@dynatrace/strato-components-preview/filters';
import { TimeframeSelector } from "@dynatrace/strato-components-preview/forms";

export const SegmentTimelineFilter = ({ timeframe, onTimeframeChange }) => {
    return (
        <Flex flexDirection="row" justifyContent="start" padding={2}>
            <SegmentSelector />
            <TimeframeSelector value={timeframe} onChange={onTimeframeChange} />

        </Flex>
    );
};
