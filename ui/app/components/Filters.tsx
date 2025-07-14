import React, { useState } from "react";

import { FilterBar } from '@dynatrace/strato-components-preview/filters';
import {
  NumberInput,
  SelectV2,
} from '@dynatrace/strato-components-preview/forms';
import { Text } from '@dynatrace/strato-components/typography';


export const Filters = ({ hostsQueryResult }: any) => {
  console.log(hostsQueryResult)
  const [hosts, setHosts] = useState<string[]>([]);
  const defaultFilterState = {
    host: { value: hosts },
    topN: { value: 10 },
  };

  return (
    <FilterBar
      onFilterChange={() => {
        /* Insert filtering logic here */
      }}
    >

      <FilterBar.Item name="host" label="Host">
        <SelectV2
          value={hosts}
          onChange={setHosts}
          name="host"
          id="host-select"
          multiple
        >
          <SelectV2.Trigger width="200px">
            <SelectV2.DisplayValue>
              <Text as="p">
                {hostsQueryResult.data?.records && hostsQueryResult.data?.records.length > 0
                  ? hosts.length + ' selected' : 'No host selected'}
              </Text>
            </SelectV2.DisplayValue>
          </SelectV2.Trigger>
          <SelectV2.Content>
            <SelectV2.EmptyState>
              No matching hosts found.
            </SelectV2.EmptyState>
            <SelectV2.Filter />

            {hostsQueryResult.data?.records[0].distinctHostNames.map((host) => (
              <SelectV2.Option key={host} value={host}>
                {host}
              </SelectV2.Option>
            ))}
          </SelectV2.Content>
        </SelectV2>
      </FilterBar.Item>
      <FilterBar.Item name="topn" label="TopN">
        <NumberInput defaultValue={defaultFilterState.topN.value} style={{ width: '200px' }} />
      </FilterBar.Item>
    </FilterBar>
  );
};