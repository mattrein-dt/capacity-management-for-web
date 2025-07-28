/* eslint-disable no-secrets/no-secrets */
import React, { useState } from "react";

import { useCurrentTheme } from "@dynatrace/strato-components/core";
import { Flex } from "@dynatrace/strato-components/layouts";

import { SegmentSelector, useSegments } from '@dynatrace/strato-components-preview/filters';
import { InputGroup } from '@dynatrace/strato-components-preview/layouts';
import { TimeframeSelector, SelectV2 } from '@dynatrace/strato-components-preview/forms';
import { Text } from '@dynatrace/strato-components/typography';
import { Button } from "@dynatrace/strato-components/buttons";
import { RefreshAutoIcon, RefreshIcon, SettingIcon } from '@dynatrace/strato-icons';

type Intervals = { label: string, value: string };

const REFRESH_INTERVALS: Intervals[] = [
    { label: 'Off', value: 'Off' },
    { label: '1 min', value: '1m' },
    { label: '5 min', value: '5m' },
    { label: '1 h', value: '1h' },
    { label: '1 d', value: '1d' },
]

export const SegmentTimelineFilter = ({timeframe, onTimeframeChange}) => {
    const { segments } = useSegments();
    /*
      const defaultFilterState = {
        text: { value: 'Dynatrace' },
        country: { value: 'Austria' },
        city: { value: ['Linz'] },
        timeframe: {
        value: {
            from: {
            absoluteDate: subDays(new Date(), 1827).toISOString(),
            value: 'now()-1827d',
            type: 'expression',
            },
            to: {
            absoluteDate: new Date().toISOString(),
            value: 'now()',
            type: 'expression',
            },
        } as TimeframeV2,
        },
    };
    const [timeframe, setTimeframe] = useState<TimeframeV2 | null>(
        defaultFilterState.timeframe.value
    );

    */

    const [refreshInterval, setRefreshInterval] = useState<{ label: string, value: string }>(REFRESH_INTERVALS[0]);

    const theme = useCurrentTheme();
    return (
        <Flex flexDirection="row" justifyContent="start" padding={2}>
            <SegmentSelector/>
            <InputGroup style={{alignItems: 'start'}}>
                <TimeframeSelector value={timeframe} onChange={onTimeframeChange}/>
                {/* <SelectV2
                    value={refreshInterval} onChange={setRefreshInterval} 
                    name="refreshInterval"
                    id="refreshInterval"
                    clearable
                >
                    <SelectV2.Trigger>
                        <SelectV2.DisplayValue>
                        <SelectV2.Prefix>
                            <RefreshAutoIcon />
                        </SelectV2.Prefix>
                        <Text as="p">
                            {refreshInterval.label}
                        </Text>
                        </SelectV2.DisplayValue>
                    </SelectV2.Trigger>
                    <SelectV2.Content>
                        {REFRESH_INTERVALS.map((interval) => (
                            <SelectV2.Option key={interval.value} value={interval}>

                                {interval.label}
                            </SelectV2.Option>
                        ))}
                    </SelectV2.Content>
                </SelectV2> */}
                {/* <Button variant="emphasized"><RefreshIcon /></Button> */}
            </InputGroup>
            {/* <Button><SettingIcon /></Button> */}

        </Flex>
    );
};


/*


    <FilterBar
        onFilterChange={() => {
        }}>
        <FilterBar.Item name="segment" label="Segment" showLabel={false}><SegmentSelector /></FilterBar.Item>
        <FilterBar.Item name="timeframe" label="Timeframe" showLabel={false}><TimeframeSelector /></FilterBar.Item>
        <FilterBar.Item name="refreshInterval" label="Refresh" showLabel={false}>
          <SelectV2
            defaultValue={refreshIntervals[0]}
            name="refreshInterval"
            id="refreshInterval"
            clearable
          >
            <SelectV2.Content>
              {refreshIntervals.map((interval) => (
                <SelectV2.Option key={interval.value} value={interval}>
                  {interval.label}
                </SelectV2.Option>
              ))}
            </SelectV2.Content>
          </SelectV2>
        </FilterBar.Item>
      </FilterBar>

      */