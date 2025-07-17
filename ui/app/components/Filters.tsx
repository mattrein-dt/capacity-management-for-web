import React, { useState } from "react";

import { FilterBar } from '@dynatrace/strato-components-preview/filters';
import {
  NumberInput,
  SelectV2,
} from '@dynatrace/strato-components-preview/forms';
import { Text } from '@dynatrace/strato-components/typography';
import { Button } from "@dynatrace/strato-components/buttons";


export const Filters = ({ availableHosts, onFilterChange, onShowTopN }: any) => {
  const [selectedHosts, setSelectedHosts] = useState<string[]>([]);
  const defaultFilterState = {
    host: { value: selectedHosts },
    topN: { value: 10 },
  };

  return (
    <FilterBar
      onFilterChange={() => {
        /* Insert filtering logic here */
        onFilterChange(selectedHosts)
      }}
    >

      <FilterBar.Item name="host" label="Host">
        <SelectV2
          value={selectedHosts}
          onChange={setSelectedHosts}
          name="host"
          id="host-select"
          multiple
          aria-label="Hosts"
        >
          <SelectV2.Trigger width="200px">
            <SelectV2.DisplayValue>
              <Text as="p">
                {selectedHosts.length > 0
                  ? selectedHosts.length + ' selected' : 'No host selected'}
              </Text>
            </SelectV2.DisplayValue>
          </SelectV2.Trigger>
          <SelectV2.Content>
            <SelectV2.EmptyState>
              No matching hosts found.
            </SelectV2.EmptyState>
            <SelectV2.Filter />

            {availableHosts.map((host) => (
              <SelectV2.Option key={host} value={host}>
                {host}
              </SelectV2.Option>
            ))}
          </SelectV2.Content>
        </SelectV2>
      </FilterBar.Item>
      <FilterBar.Item name="topn" label="TopN">
        <Button onClick={onShowTopN} style={{float: 'right'}}>Details</Button>
        {/* <NumberInput aria-label="Top N" defaultValue={defaultFilterState.topN.value} style={{ width: '200px' }} /> */}
      </FilterBar.Item>
    </FilterBar>
  );
};