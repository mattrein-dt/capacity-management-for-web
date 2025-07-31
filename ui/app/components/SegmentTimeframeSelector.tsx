import React from "react";

import { Flex } from "@dynatrace/strato-components/layouts";

import { SegmentSelector } from '@dynatrace/strato-components-preview/filters';

export const SegmentTimelineFilter = () => {
    return (
        <Flex flexDirection="row" justifyContent="start" padding={2}>
            <SegmentSelector/>
        </Flex>
    );
};
